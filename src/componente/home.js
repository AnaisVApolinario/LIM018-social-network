import { createPost, serverTime, getUsers } from '../firebaseconfig/post.js';
import { getCurrentUser } from '../firebaseconfig/auth.js';
import { icons } from '../lib/icons.js';
import {
  safeImageSrc,
  showToast,
  setLoading,
  openDialog,
  closeDialog,
  closeOnBackdrop,
} from './utils.js';
import { topBar, bottomNav } from './nav.js';
import { imagePickerHTML, createImagePicker } from './imagePicker.js';
import { mountFeed, MAX_POST_LENGTH } from './postFeed.js';

export const homeView = () => {
  const user = getCurrentUser();
  const home = /* html */`
    ${topBar(user)}
    <div class="page">
      <h1 class="sr-only">Inicio</h1>

      <button type="button" class="composer-card" id="agregar">
        <img class="avatar" id="composerAvatar" src="${safeImageSrc(user && user.photoURL)}" alt="" referrerpolicy="no-referrer">
        <span class="composer-card__text">¿Qué quieres compartir hoy?</span>
        <span class="composer-card__icon">${icons.image}</span>
      </button>

      <div id="feed" class="feed"></div>
    </div>

    <button type="button" class="fab" id="fab" aria-label="Crear publicación">${icons.plus}</button>

    <dialog class="modal" id="composerDialog" aria-labelledby="composerTitle">
      <div class="modal__box">
        <div class="modal__header">
          <h2 class="modal__title" id="composerTitle">Crear publicación</h2>
          <button type="button" class="icon-btn" id="btn-cerrar" aria-label="Cerrar">${icons.close}</button>
        </div>
        <div class="field">
          <label for="descripcion" class="sr-only">¿Qué quieres compartir?</label>
          <textarea id="descripcion" class="input" rows="5" maxlength="${MAX_POST_LENGTH}" placeholder="Cuéntanos una historia, pide ayuda o busca un hogar para un peludito…"></textarea>
          <span class="field__hint" id="charCount" aria-hidden="true">0/${MAX_POST_LENGTH}</span>
        </div>
        ${imagePickerHTML('composerImage')}
        <p class="field__error" id="msg" role="alert"></p>
        <div class="modal__actions">
          <button type="button" class="btn btn--primary" id="btn-publicar">Publicar</button>
        </div>
      </div>
    </dialog>

    ${bottomNav('#/home')}`;

  const sectionHome = document.createElement('section');
  sectionHome.classList.add('app');
  sectionHome.innerHTML = home;
  return sectionHome;
};

export const homeDom = () => {
  const user = getCurrentUser();
  const dialog = document.querySelector('#composerDialog');
  const textarea = document.querySelector('#descripcion');
  const counter = document.querySelector('#charCount');
  const msg = document.querySelector('#msg');
  const buttonPost = document.querySelector('#btn-publicar');
  const feedEl = document.querySelector('#feed');
  const picker = createImagePicker(dialog.querySelector('[data-image-picker]'), { maxSize: 1080 });

  // Foto de perfil actualizada (la de Auth solo existe para cuentas de Google)
  getUsers([user.uid]).then((users) => {
    const me = users.get(user.uid);
    if (me && me.photo) {
      const src = safeImageSrc(me.photo);
      document.querySelector('#topbarAvatar').src = src;
      document.querySelector('#composerAvatar').src = src;
    }
  });

  const openComposer = () => {
    msg.textContent = '';
    openDialog(dialog);
    textarea.focus();
  };

  document.querySelector('#agregar').addEventListener('click', openComposer);
  document.querySelector('#fab').addEventListener('click', openComposer);
  feedEl.addEventListener('click', (event) => {
    if (event.target.closest('[data-open-composer]')) openComposer();
  });
  document.querySelector('#btn-cerrar').addEventListener('click', () => closeDialog(dialog));
  closeOnBackdrop(dialog);

  textarea.addEventListener('input', () => {
    counter.textContent = `${textarea.value.length}/${MAX_POST_LENGTH}`;
    msg.textContent = '';
  });

  buttonPost.addEventListener('click', async () => {
    const content = textarea.value.trim();
    const image = picker.get();
    if (!content && !image) {
      msg.textContent = 'Escribe algo o agrega una foto para publicar.';
      return;
    }

    const post = {
      userId: user.uid,
      userName: user.displayName || 'Usuario',
      content,
      time: serverTime,
      likes: [],
    };
    if (image) post.image = image;

    setLoading(buttonPost, true);
    try {
      await createPost(post);
      closeDialog(dialog);
      textarea.value = '';
      counter.textContent = `0/${MAX_POST_LENGTH}`;
      picker.reset();
      showToast('¡Publicado! 🐾', 'success');
    } catch (error) {
      msg.textContent = 'No pudimos publicar. Revisa tu conexión e inténtalo de nuevo.';
    } finally {
      setLoading(buttonPost, false);
    }
  });

  // Devuelve la función de limpieza: el router la ejecuta al salir de esta pantalla
  return mountFeed({
    container: feedEl,
    emptyTitle: 'Aún no hay publicaciones',
    emptyText: 'Sé la primera persona en compartir una historia con la comunidad.',
    emptyCta: true,
  });
};
