import { logOut, getCurrentUser, completeUserInfo } from '../firebaseconfig/auth.js';
import { getUsers, invalidateUser, updateUserDoc } from '../firebaseconfig/post.js';
import { icons } from '../lib/icons.js';
import { compressImage } from '../lib/images.js';
import {
  escapeHTML,
  safeImageSrc,
  showError,
  hideError,
  showToast,
  setLoading,
  openDialog,
  closeDialog,
  closeOnBackdrop,
} from './utils.js';
import { topBar, bottomNav } from './nav.js';
import { mountFeed } from './postFeed.js';

const MAX_BIO = 160;

export const profileView = () => {
  const user = getCurrentUser();
  const profile = /* html */ `
    ${topBar(user)}
    <div class="page">
      <h1 class="sr-only">Mi perfil</h1>

      <section class="profile-card" aria-label="Mi perfil">
        <img class="avatar avatar--xl" id="profileAvatar" src="${safeImageSrc(user && user.photoURL)}" alt="Mi foto de perfil" referrerpolicy="no-referrer">
        <p class="profile-card__name" id="profileName">${escapeHTML(user && user.displayName)}</p>
        <p class="profile-card__email" id="profileEmail">${escapeHTML(user && user.email)}</p>
        <p class="profile-card__bio" id="profileBio"></p>
        <dl class="profile-stats">
          <div><dt>Publicaciones</dt><dd id="statPosts">0</dd></div>
          <div><dt>Me gusta recibidos</dt><dd id="statLikes">0</dd></div>
        </dl>
        <div class="profile-actions">
          <button type="button" class="btn btn--primary" id="btn-editar">${icons.edit}<span>Editar perfil</span></button>
          <button type="button" class="btn btn--outline" id="cierreSesion">${icons.logout}<span>Cerrar sesión</span></button>
        </div>
      </section>

      <h2 class="section-title">Mis publicaciones</h2>
      <div id="feed" class="feed"></div>
    </div>

    <dialog class="modal" id="editProfileDialog" aria-labelledby="editProfileTitle">
      <form class="modal__box" id="editProfileForm" novalidate>
        <div class="modal__header">
          <h2 class="modal__title" id="editProfileTitle">Editar perfil</h2>
          <button type="button" class="icon-btn" id="btn-cerrar" aria-label="Cerrar">${icons.close}</button>
        </div>

        <div class="avatar-edit">
          <img class="avatar avatar--xl" id="editAvatarPreview" src="imagenes/usuario.png" alt="Vista previa de tu foto de perfil">
          <input class="sr-only" type="file" id="editAvatar" accept="image/jpeg,image/png,image/webp">
          <label for="editAvatar" class="btn btn--soft btn--sm">${icons.image}<span>Cambiar foto</span></label>
        </div>
        <p class="field__error" id="avatarError" role="alert"></p>

        <div class="field">
          <label for="editName">Nombre</label>
          <input class="input" type="text" id="editName" maxlength="40" autocomplete="name" aria-describedby="alertEditName" required>
          <span class="field__error" id="alertEditName" aria-live="polite"></span>
        </div>

        <div class="field">
          <label for="editBio">Acerca de ti</label>
          <textarea class="input" id="editBio" rows="3" maxlength="${MAX_BIO}" placeholder="Cuéntanos qué animales te enamoran"></textarea>
          <span class="field__hint" id="bioCount" aria-hidden="true">0/${MAX_BIO}</span>
        </div>

        <div class="modal__actions">
          <button type="button" class="btn btn--outline" id="btn-cancelar">Cancelar</button>
          <button type="submit" class="btn btn--primary" id="btn-guardar-perfil">Guardar</button>
        </div>
      </form>
    </dialog>

    ${bottomNav('#/profile')}`;

  const sectionProfile = document.createElement('section');
  sectionProfile.classList.add('app');
  sectionProfile.innerHTML = profile;
  return sectionProfile;
};

export const profileDom = () => {
  const user = getCurrentUser();
  const uid = user.uid;
  const dialog = document.querySelector('#editProfileDialog');
  const form = document.querySelector('#editProfileForm');
  const nameInput = document.querySelector('#editName');
  const bioInput = document.querySelector('#editBio');
  const bioCount = document.querySelector('#bioCount');
  const alertName = document.querySelector('#alertEditName');
  const avatarInput = document.querySelector('#editAvatar');
  const avatarPreview = document.querySelector('#editAvatarPreview');
  const avatarError = document.querySelector('#avatarError');
  const saveBtn = document.querySelector('#btn-guardar-perfil');

  let current = {};
  let stopFeed = null;
  let pendingPhoto; // undefined = sin cambios; string = foto nueva ya comprimida

  const renderProfile = async () => {
    const users = await getUsers([uid]);
    current = users.get(uid) || {};
    const name = current.name || user.displayName || 'Usuario';
    const photo = safeImageSrc(current.photo || user.photoURL);
    const bio = current.bio || '';

    document.querySelector('#profileName').textContent = name;
    document.querySelector('#profileEmail').textContent = user.email || '';
    document.querySelector('#profileAvatar').src = photo;
    document.querySelector('#topbarAvatar').src = photo;
    const bioEl = document.querySelector('#profileBio');
    bioEl.textContent = bio || 'Aún no has escrito nada sobre ti. ¡Cuéntanos qué animales te enamoran!';
    bioEl.classList.toggle('is-empty', !bio);
  };

  const openEditor = () => {
    nameInput.value = current.name || user.displayName || '';
    bioInput.value = current.bio || '';
    bioCount.textContent = `${bioInput.value.length}/${MAX_BIO}`;
    avatarPreview.src = safeImageSrc(current.photo || user.photoURL);
    avatarError.textContent = '';
    hideError(alertName);
    pendingPhoto = undefined;
    openDialog(dialog);
  };

  document.querySelector('#btn-editar').addEventListener('click', openEditor);
  document.querySelector('#btn-cerrar').addEventListener('click', () => closeDialog(dialog));
  document.querySelector('#btn-cancelar').addEventListener('click', () => closeDialog(dialog));
  closeOnBackdrop(dialog);

  bioInput.addEventListener('input', () => {
    bioCount.textContent = `${bioInput.value.length}/${MAX_BIO}`;
  });

  // Cambiar foto de perfil (antes el botón "Cambiar Foto" no hacía nada)
  avatarInput.addEventListener('change', async () => {
    const file = avatarInput.files && avatarInput.files[0];
    if (!file) return;
    avatarError.textContent = '';
    try {
      pendingPhoto = await compressImage(file, { maxSize: 256, quality: 0.8 });
      avatarPreview.src = pendingPhoto;
    } catch (error) {
      avatarError.textContent = error.message;
    }
    avatarInput.value = '';
  });

  // Antes el botón de guardar del perfil no tenía ninguna función asignada
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const name = nameInput.value.trim();
    if (name.length < 2) {
      showError(alertName, 'El nombre debe tener al menos 2 letras');
      nameInput.focus();
      return;
    }
    hideError(alertName);

    const update = { name, bio: bioInput.value.trim() };
    if (pendingPhoto !== undefined) update.photo = pendingPhoto;

    setLoading(saveBtn, true);
    try {
      await updateUserDoc(uid, update);
      await completeUserInfo({ displayName: name });
      invalidateUser(uid);
      await renderProfile();
      if (stopFeed) stopFeed.refresh(); // mis publicaciones muestran el nombre/foto nuevos
      closeDialog(dialog);
      showToast('Perfil actualizado', 'success');
    } catch (error) {
      showError(alertName, 'No pudimos guardar los cambios. Inténtalo de nuevo.');
    } finally {
      setLoading(saveBtn, false);
    }
  });

  document.querySelector('#cierreSesion').addEventListener('click', () => {
    sessionStorage.clear();
    logOut();
  });

  renderProfile();

  stopFeed = mountFeed({
    container: document.querySelector('#feed'),
    userId: uid,
    emptyTitle: 'Todavía no has publicado',
    emptyText: 'Cuando compartas algo en el inicio, aparecerá aquí.',
    onData: (models) => {
      document.querySelector('#statPosts').textContent = String(models.length);
      document.querySelector('#statLikes').textContent = String(
        models.reduce((total, model) => total + model.likes.length, 0),
      );
    },
  });
  return stopFeed;
};
