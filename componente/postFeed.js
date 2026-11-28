import {
  onGetPosts,
  toggleLike,
  deletePost,
  updatePostContent,
  getUsers,
} from '../firebaseconfig/post.js';
import { getCurrentUser } from '../firebaseconfig/auth.js';
import { icons } from '../lib/icons.js';
import {
  escapeHTML,
  safeImageSrc,
  timeAgo,
  showToast,
  setLoading,
  openDialog,
  closeDialog,
  closeOnBackdrop,
} from './utils.js';
import { imagePickerHTML, createImagePicker } from './imagePicker.js';

export const MAX_POST_LENGTH = 500;

/* ------------------------------- Modelo de datos ------------------------------- */

const toViewModel = (docSnap, authors) => {
  // 'estimate' => mientras el servidor confirma la hora, usamos la del dispositivo
  const data = docSnap.data({ serverTimestamps: 'estimate' });
  const author = authors.get(data.userId) || {};
  const created = data.time && typeof data.time.toDate === 'function' ? data.time.toDate() : null;
  return {
    id: docSnap.id,
    userId: data.userId,
    // El nombre y la foto vienen del perfil actual; si no existe, de lo guardado en el post
    name: author.name || data.userName || 'Usuario',
    photo: safeImageSrc(author.photo || data.photoUser),
    content: data.content || '',
    image: safeImageSrc(data.image, ''),
    likes: Array.isArray(data.likes) ? data.likes : [],
    edited: Boolean(data.edited),
    created,
    legacyDate: data.fechaPost || '', // publicaciones antiguas guardaban la fecha como texto
  };
};

/* --------------------------------- Plantillas --------------------------------- */

const likeButton = (model, uid) => {
  const liked = model.likes.indexOf(uid) !== -1;
  const label = liked ? 'Quitar me gusta' : 'Me gusta';
  return `<button type="button" class="like-btn${liked ? ' is-liked' : ''}" data-action="like" aria-pressed="${liked}" aria-label="${label}, ${model.likes.length} en total">
    ${liked ? icons.heartFilled : icons.heart}<span>${model.likes.length}</span>
  </button>`;
};

const postHTML = (model, uid) => {
  const isOwner = model.userId === uid;
  const label = model.created ? timeAgo(model.created) : model.legacyDate;
  const timeAttrs = model.created
    ? ` datetime="${model.created.toISOString()}" data-ts="${model.created.getTime()}"`
    : '';
  const name = escapeHTML(model.name);
  return `
    <article class="post" data-id="${escapeHTML(model.id)}">
      <header class="post__header">
        <img class="avatar" src="${escapeHTML(model.photo)}" alt="" loading="lazy" referrerpolicy="no-referrer">
        <div class="post__meta">
          <span class="post__author">${name}</span>
          <span class="post__sub"><time class="post__time"${timeAttrs}>${escapeHTML(label)}</time>${model.edited ? '<span class="post__edited"> · editado</span>' : ''}</span>
        </div>
        ${isOwner ? `
        <div class="post__actions">
          <button type="button" class="icon-btn" data-action="edit" aria-label="Editar publicación">${icons.edit}</button>
          <button type="button" class="icon-btn icon-btn--danger" data-action="delete" aria-label="Eliminar publicación">${icons.trash}</button>
        </div>` : ''}
      </header>
      ${model.content ? `<p class="post__text">${escapeHTML(model.content)}</p>` : ''}
      ${model.image ? `<img class="post__image" src="${escapeHTML(model.image)}" alt="Foto compartida por ${name}" loading="lazy">` : ''}
      <footer class="post__footer">${likeButton(model, uid)}</footer>
    </article>`;
};

const feedTemplate = ({ emptyTitle, emptyText, emptyCta }) => `
  <div class="feed__list" aria-busy="true">
    <div class="skeleton-card" aria-hidden="true"></div>
    <div class="skeleton-card" aria-hidden="true"></div>
  </div>
  <div class="empty-state" data-empty hidden>
    <span class="empty-state__icon">${icons.paw}</span>
    <h2>${emptyTitle}</h2>
    <p>${emptyText}</p>
    ${emptyCta ? '<button type="button" class="btn btn--accent" data-open-composer>Crear publicación</button>' : ''}
  </div>
  <div class="empty-state" data-feed-error hidden>
    <h2>No pudimos cargar las publicaciones</h2>
    <p>Revisa tu conexión e inténtalo de nuevo.</p>
    <button type="button" class="btn btn--outline" data-retry>Reintentar</button>
  </div>
  <div class="feed__more" data-more hidden>
    <button type="button" class="btn btn--outline" data-more-btn>Ver más publicaciones</button>
  </div>

  <dialog class="modal" data-edit-dialog aria-labelledby="editPostTitle">
    <div class="modal__box">
      <div class="modal__header">
        <h2 class="modal__title" id="editPostTitle">Editar publicación</h2>
        <button type="button" class="icon-btn" data-close aria-label="Cerrar">${icons.close}</button>
      </div>
      <div class="field">
        <label for="editPostText" class="sr-only">Texto de la publicación</label>
        <textarea id="editPostText" class="input" rows="5" maxlength="${MAX_POST_LENGTH}" data-edit-text></textarea>
      </div>
      ${imagePickerHTML('editPostImage')}
      <p class="field__error" data-edit-error role="alert"></p>
      <div class="modal__actions">
        <button type="button" class="btn btn--outline" data-close>Cancelar</button>
        <button type="button" class="btn btn--primary" data-edit-save>Guardar cambios</button>
      </div>
    </div>
  </dialog>

  <dialog class="modal modal--sm" data-delete-dialog aria-labelledby="deletePostTitle">
    <div class="modal__box">
      <h2 class="modal__title" id="deletePostTitle">¿Eliminar publicación?</h2>
      <p class="modal__text">Esta acción no se puede deshacer.</p>
      <div class="modal__actions">
        <button type="button" class="btn btn--outline" data-close>Cancelar</button>
        <button type="button" class="btn btn--danger" data-delete-confirm>Sí, eliminar</button>
      </div>
    </div>
  </dialog>`;

/* ------------------------- Sincronización con el DOM ------------------------- */

// Cambia cuando cambia lo "pesado" de la tarjeta (texto, foto, autor). Los likes se tratan aparte.
const bodySignature = (model, uid) => [
  model.name,
  model.photo.length + model.photo.slice(-24),
  model.content,
  model.image.length + model.image.slice(-24),
  model.edited,
  model.userId === uid,
].join('\u0001');

const syncList = (list, models, uid) => {
  const current = new Map();
  Array.from(list.children).forEach((el) => {
    if (el.dataset.id) current.set(el.dataset.id, el);
  });
  const keep = new Set(models.map((m) => m.id));

  models.forEach((model, index) => {
    const signature = bodySignature(model, uid);
    const likesSignature = model.likes.join(',');
    let el = current.get(model.id);

    if (!el || el.dataset.sig !== signature) {
      const template = document.createElement('template');
      template.innerHTML = postHTML(model, uid).trim();
      const fresh = template.content.firstElementChild;
      fresh.dataset.sig = signature;
      fresh.dataset.likes = likesSignature;
      if (el) el.replaceWith(fresh);
      el = fresh;
    } else if (el.dataset.likes !== likesSignature) {
      // Solo cambiaron los "me gusta": actualizamos el botón sin tocar la foto
      const previouslyLiked = el.dataset.likes.split(',').indexOf(uid) !== -1;
      const holder = document.createElement('div');
      holder.innerHTML = likeButton(model, uid);
      const newButton = holder.firstElementChild;
      if (!previouslyLiked && model.likes.indexOf(uid) !== -1) newButton.classList.add('pop');
      el.querySelector('[data-action="like"]').replaceWith(newButton);
      el.dataset.likes = likesSignature;
    }

    if (list.children[index] !== el) list.insertBefore(el, list.children[index] || null);
  });

  current.forEach((el, id) => {
    if (!keep.has(id)) el.remove();
  });
};

/* ------------------------------------ API ------------------------------------ */

/**
 * Monta la lista de publicaciones dentro de `container`.
 * @returns {Function} función de limpieza (cancela el listener y el temporizador);
 *   además trae `.refresh()` para volver a pintar sin esperar un cambio en Firestore
 */
export const mountFeed = ({
  container,
  userId = null,
  pageSize = 15,
  emptyTitle = 'Aún no hay publicaciones',
  emptyText = 'Sé la primera persona en compartir algo con la comunidad.',
  emptyCta = false,
  onData,
}) => {
  container.innerHTML = feedTemplate({ emptyTitle, emptyText, emptyCta });
  const uid = getCurrentUser().uid;

  const list = container.querySelector('.feed__list');
  const emptyEl = container.querySelector('[data-empty]');
  const errorEl = container.querySelector('[data-feed-error]');
  const moreWrap = container.querySelector('[data-more]');
  const editDialog = container.querySelector('[data-edit-dialog]');
  const deleteDialog = container.querySelector('[data-delete-dialog]');
  const editText = container.querySelector('[data-edit-text]');
  const editError = container.querySelector('[data-edit-error]');
  const editSave = container.querySelector('[data-edit-save]');
  const editPicker = createImagePicker(editDialog.querySelector('[data-image-picker]'), { maxSize: 1080 });

  const models = new Map();
  let limitCount = pageSize;
  let unsubscribe = null;
  let renderToken = 0;
  let lastSnapshot = null;
  let disposed = false;
  let editingId = null;
  let deletingId = null;

  const clearSkeletons = () => {
    list.querySelectorAll('.skeleton-card').forEach((el) => el.remove());
    list.setAttribute('aria-busy', 'false');
  };

  const handleSnapshot = async (snapshot) => {
    lastSnapshot = snapshot;
    renderToken += 1;
    const token = renderToken;
    const authorIds = Array.from(new Set(snapshot.docs.map((d) => d.data().userId)));
    const authors = await getUsers(authorIds);
    if (disposed || token !== renderToken) return; // llegó un snapshot más nuevo

    const sorted = snapshot.docs
      .map((d) => toViewModel(d, authors))
      .sort((a, b) => (b.created ? b.created.getTime() : 0) - (a.created ? a.created.getTime() : 0));

    models.clear();
    sorted.forEach((m) => models.set(m.id, m));

    errorEl.hidden = true;
    clearSkeletons();
    syncList(list, sorted, uid);
    emptyEl.hidden = sorted.length > 0;
    moreWrap.hidden = userId !== null || snapshot.size < limitCount;
    if (onData) onData(sorted);
  };

  const subscribe = () => {
    if (unsubscribe) unsubscribe();
    unsubscribe = onGetPosts(handleSnapshot, {
      userId,
      max: limitCount,
      onError: () => {
        clearSkeletons();
        errorEl.hidden = false;
      },
    });
  };

  /* ---- Eventos (un solo listener para toda la lista) ---- */
  list.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const model = models.get(button.closest('.post').dataset.id);
    if (!model) return;

    if (button.dataset.action === 'like') {
      button.disabled = true;
      toggleLike(model.id, uid, model.likes.indexOf(uid) !== -1).catch(() => {
        button.disabled = false;
        showToast('No pudimos registrar tu me gusta. Inténtalo otra vez.', 'error');
      });
    } else if (button.dataset.action === 'edit') {
      editingId = model.id;
      editText.value = model.content;
      editError.textContent = '';
      editPicker.set(model.image || null);
      openDialog(editDialog);
    } else if (button.dataset.action === 'delete') {
      deletingId = model.id;
      openDialog(deleteDialog);
    }
  });

  [editDialog, deleteDialog].forEach((dialog) => {
    closeOnBackdrop(dialog);
    dialog.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => closeDialog(dialog));
    });
  });

  editSave.addEventListener('click', async () => {
    const text = editText.value.trim();
    const image = editPicker.get();
    if (!text && !image) {
      editError.textContent = 'La publicación no puede quedar vacía.';
      return;
    }
    setLoading(editSave, true);
    try {
      await updatePostContent(editingId, { content: text, image });
      closeDialog(editDialog);
      showToast('Publicación actualizada', 'success');
    } catch (error) {
      editError.textContent = 'No pudimos guardar los cambios. Inténtalo de nuevo.';
    } finally {
      setLoading(editSave, false);
    }
  });

  container.querySelector('[data-delete-confirm]').addEventListener('click', async (event) => {
    const button = event.currentTarget;
    setLoading(button, true);
    try {
      await deletePost(deletingId);
      closeDialog(deleteDialog);
      showToast('Publicación eliminada', 'success');
    } catch (error) {
      showToast('No pudimos eliminarla. Inténtalo de nuevo.', 'error');
    } finally {
      setLoading(button, false);
    }
  });

  container.querySelector('[data-more-btn]').addEventListener('click', () => {
    limitCount += pageSize;
    subscribe();
  });

  container.querySelector('[data-retry]').addEventListener('click', () => {
    errorEl.hidden = true;
    subscribe();
  });

  // Actualiza "hace 5 minutos" sin recargar
  const timer = setInterval(() => {
    list.querySelectorAll('time[data-ts]').forEach((el) => {
      el.textContent = timeAgo(new Date(Number(el.dataset.ts)));
    });
  }, 60000);

  subscribe();

  const stop = () => {
    disposed = true;
    if (unsubscribe) unsubscribe();
    clearInterval(timer);
  };
  // Vuelve a pintar con los datos actuales de los autores (por ejemplo, tras editar tu perfil)
  stop.refresh = () => {
    if (lastSnapshot) handleSnapshot(lastSnapshot);
  };
  return stop;
};
