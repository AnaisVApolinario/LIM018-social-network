/* eslint-disable no-param-reassign */
import { icons } from '../lib/icons.js';

/* ------------------------- Validación de formularios ------------------------- */
// (se conservan los nombres originales: showError, hideError, validateEmpty)

const inputOf = (alerta) => {
  const field = alerta.closest ? alerta.closest('.field') : null;
  return field ? field.querySelector('.input') : null;
};

export const showError = (alerta, mensaje) => {
  alerta.textContent = mensaje;
  alerta.classList.add('field__error');
  const input = inputOf(alerta);
  if (input) input.setAttribute('aria-invalid', 'true');
};

export const hideError = (alerta) => {
  alerta.textContent = '';
  const input = inputOf(alerta);
  if (input) input.removeAttribute('aria-invalid');
};

// Ahora devuelve true/false para poder detener el envío si hay errores
export const validateEmpty = (valueInput, alerts, msj) => {
  if (valueInput.trim().length === 0) {
    showError(alerts, msj);
    return false;
  }
  hideError(alerts);
  return true;
};

export const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);

const AUTH_MESSAGES = {
  'auth/invalid-email': 'Ingresa un correo válido.',
  'auth/user-not-found': 'No encontramos una cuenta con ese correo.',
  'auth/wrong-password': 'La contraseña es incorrecta.',
  'auth/invalid-credential': 'Correo o contraseña incorrectos.',
  'auth/user-disabled': 'Esta cuenta está deshabilitada.',
  'auth/too-many-requests': 'Demasiados intentos. Espera unos minutos e inténtalo otra vez.',
  'auth/email-already-in-use': 'Ese correo ya está registrado. Prueba iniciando sesión.',
  'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.',
  'auth/network-request-failed': 'Sin conexión. Revisa tu internet e inténtalo de nuevo.',
  'auth/popup-closed-by-user': '',
  'auth/cancelled-popup-request': '',
};

// Mensaje en español para cada error de Firebase ('' = no mostrar nada)
export const authErrorMessage = (code) => (
  Object.prototype.hasOwnProperty.call(AUTH_MESSAGES, code)
    ? AUTH_MESSAGES[code]
    : 'Ocurrió un error inesperado. Inténtalo de nuevo.'
);

/* -------------------------------- Seguridad -------------------------------- */

const ENTITIES = {
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
};

// Evita XSS: todo texto escrito por personas debe pasar por aquí antes de usar innerHTML
export const escapeHTML = (value) => String(value === undefined || value === null ? '' : value)
  .replace(/[&<>"']/g, (char) => ENTITIES[char]);

// Solo aceptamos fotos https o data:image; cualquier otra cosa usa la imagen de respaldo
export const safeImageSrc = (src, fallback = 'imagenes/usuario.png') => (
  typeof src === 'string' && /^(https:\/\/|data:image\/(jpeg|png|webp|gif);base64,)/.test(src)
    ? src
    : fallback
);

/* ---------------------------------- Fechas ---------------------------------- */

const rtf = typeof Intl !== 'undefined' && Intl.RelativeTimeFormat
  ? new Intl.RelativeTimeFormat('es', { numeric: 'auto' })
  : null;

// "justo ahora", "hace 5 minutos", "ayer"... y la fecha completa si ya pasó una semana
export const timeAgo = (date, now = Date.now()) => {
  const diff = Math.round((date.getTime() - now) / 1000);
  const abs = Math.abs(diff);
  if (abs < 45 || diff > 0) return 'justo ahora';
  if (!rtf) return date.toLocaleDateString('es-PE');
  if (abs < 3600) return rtf.format(Math.round(diff / 60), 'minute');
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), 'hour');
  if (abs < 604800) return rtf.format(Math.round(diff / 86400), 'day');
  return date.toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' });
};

/* ------------------------------- Interfaz (UI) ------------------------------- */

export const showToast = (message, type = 'info') => {
  const host = document.querySelector('#toasts');
  if (!host) return;
  // Máximo 2 avisos a la vez: si llegan más, quitamos el más antiguo
  while (host.children.length >= 2) host.firstElementChild.remove();
  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.textContent = message;
  host.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('toast--out');
    setTimeout(() => toast.remove(), 300);
  }, 3800);
};

// Estado "cargando": bloquea el botón (evita doble envío) y muestra un spinner
export const setLoading = (button, loading) => {
  button.disabled = loading;
  button.classList.toggle('is-loading', loading);
  button.setAttribute('aria-busy', loading ? 'true' : 'false');
};

export const openDialog = (dialog) => {
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', '');
};

export const closeDialog = (dialog) => {
  if (typeof dialog.close === 'function') dialog.close();
  else dialog.removeAttribute('open');
};

// Cierra el diálogo al hacer clic fuera de la caja
export const closeOnBackdrop = (dialog) => {
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) closeDialog(dialog);
  });
};

// Botón "ojito" para mostrar/ocultar contraseñas
export const bindPasswordToggle = (root) => {
  root.querySelectorAll('[data-toggle-password]').forEach((button) => {
    button.innerHTML = icons.eye;
    button.addEventListener('click', () => {
      const input = button.closest('.field').querySelector('input');
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      button.innerHTML = show ? icons.eyeOff : icons.eye;
      button.setAttribute('aria-pressed', String(show));
      button.setAttribute('aria-label', show ? 'Ocultar contraseña' : 'Mostrar contraseña');
    });
  });
};

/* --------- Funciones originales (se mantienen por compatibilidad) --------- */

export const btnModales = (boton, ventana, vista) => {
  boton.addEventListener('click', () => {
    ventana.style.display = vista;
  });
};

export const limpiarInputs = (boton, elemento) => {
  boton.addEventListener('click', () => {
    elemento.value = '';
  });
};

export const limpiarLabels = (boton, elemento) => {
  boton.addEventListener('click', () => {
    elemento.textContent = '';
  });
};
