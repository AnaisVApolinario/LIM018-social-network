import {
  logInWithEmail,
  signUpWithGmail,
  resetPassword,
  emailVerification,
  signOutQuietly,
} from '../firebaseconfig/auth.js';
import { ensureUserDoc } from '../firebaseconfig/post.js';
import { icons } from '../lib/icons.js';
import {
  validateEmpty,
  showError,
  hideError,
  isValidEmail,
  authErrorMessage,
  showToast,
  setLoading,
  bindPasswordToggle,
  openDialog,
  closeDialog,
} from './utils.js';

export const loginview = () => {
  const login = /* html */ `
    <div class="auth__card">
      <a class="auth__back" href="#">${icons.arrowLeft}<span>Volver</span></a>
      <img class="auth__logo" src="imagenes/titulo.png" alt="Patitas Preciosas">
      <h1 class="auth__title">¡Qué bueno verte de nuevo!</h1>
      <p class="auth__subtitle">Inicia sesión para ver lo que comparte la comunidad.</p>

      <form class="form login" novalidate>
        <div class="field">
          <label for="userGmail">Correo electrónico</label>
          <div class="field__control field__control--icon">
            <span class="field__icon">${icons.mail}</span>
            <input class="input" type="email" id="userGmail" autocomplete="email" inputmode="email" placeholder="tucorreo@ejemplo.com" aria-describedby="alertgmail" required>
          </div>
          <span id="alertgmail" class="field__error" aria-live="polite"></span>
        </div>

        <div class="field">
          <label for="userPassword">Contraseña</label>
          <div class="field__control field__control--icon field__control--toggle">
            <span class="field__icon">${icons.lock}</span>
            <input class="input" type="password" id="userPassword" autocomplete="current-password" placeholder="Tu contraseña" aria-describedby="alertpassword" required>
            <button type="button" class="icon-btn field__toggle" data-toggle-password aria-label="Mostrar contraseña" aria-pressed="false"></button>
          </div>
          <span id="alertpassword" class="field__error" aria-live="polite"></span>
        </div>

        <button type="button" class="link-btn" id="btn-forgot">¿Olvidaste tu contraseña?</button>

        <button class="btn btn--primary btn--block" id="btn-login" type="submit">Iniciar sesión</button>
        <div class="divider"><span>o</span></div>
        <button class="btn btn--outline btn--block" id="btn-google" type="button">
          <img src="imagenes/google.png" alt="" width="20" height="20">Continuar con Google
        </button>
      </form>

      <p class="auth__switch">¿No tienes una cuenta? <a href="#/registro">Regístrate</a></p>
    </div>

    <dialog class="modal modal--sm" id="verifyDialog" aria-labelledby="verifyTitle">
      <div class="modal__box modal__box--center">
        <h2 class="modal__title" id="verifyTitle">Verifica tu correo</h2>
        <p class="modal__text">Tu cuenta aún no está verificada. Revisa tu bandeja de entrada (y la carpeta de spam) y haz clic en el enlace que te enviamos.</p>
        <div class="modal__actions">
          <button type="button" class="btn btn--outline" id="btn-resend">Reenviar correo</button>
          <button type="button" class="btn btn--primary modalButton" id="btn-verify-ok">Entendido</button>
        </div>
      </div>
    </dialog>`;

  const sectionLogin = document.createElement('section');
  sectionLogin.classList.add('auth');
  sectionLogin.innerHTML = login;
  return sectionLogin;
};

export const loginDom = () => {
  const form = document.querySelector('form.login');
  const btnLogin = document.querySelector('#btn-login');
  const btnGoogle = document.querySelector('#btn-google');
  const btnForgot = document.querySelector('#btn-forgot');
  const gmailInput = document.querySelector('#userGmail');
  const passwordInput = document.querySelector('#userPassword');
  const alertGmail = document.querySelector('#alertgmail');
  const alertPassword = document.querySelector('#alertpassword');
  const verifyDialog = document.querySelector('#verifyDialog');
  let pendingVerification = false;

  bindPasswordToggle(form);

  const goHome = async (user) => {
    try {
      await ensureUserDoc(user);
    } catch (error) {
      // No bloqueamos el ingreso si solo falló guardar el perfil
    }
    window.location.hash = '#/home';
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const email = gmailInput.value.trim();
    const password = passwordInput.value;

    let valid = validateEmpty(email, alertGmail, 'Ingresa tu correo electrónico');
    if (valid && !isValidEmail(email)) {
      showError(alertGmail, 'Ingresa un correo válido');
      valid = false;
    }
    if (!validateEmpty(password, alertPassword, 'Ingresa tu contraseña')) valid = false;
    if (!valid) return;

    setLoading(btnLogin, true);
    try {
      const { user } = await logInWithEmail(email, password);
      if (!user.emailVerified) {
        pendingVerification = true;
        openDialog(verifyDialog);
        return;
      }
      await goHome(user);
    } catch (error) {
      const message = authErrorMessage(error.code);
      if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-email') {
        showError(alertGmail, message);
      } else if (message) {
        showError(alertPassword, message);
      }
    } finally {
      setLoading(btnLogin, false);
    }
  });

  gmailInput.addEventListener('input', () => hideError(alertGmail));
  passwordInput.addEventListener('input', () => hideError(alertPassword));

  // Antes el enlace "¿Olvidaste tu contraseña?" no hacía nada
  btnForgot.addEventListener('click', async () => {
    const email = gmailInput.value.trim();
    if (!isValidEmail(email)) {
      showError(alertGmail, 'Escribe tu correo arriba y vuelve a presionar este enlace');
      gmailInput.focus();
      return;
    }
    try {
      await resetPassword(email);
    } catch (error) {
      if (error.code === 'auth/network-request-failed' || error.code === 'auth/too-many-requests') {
        showToast(authErrorMessage(error.code), 'error');
        return;
      }
    }
    // Mensaje genérico a propósito: no revelamos si el correo existe o no
    showToast('Si existe una cuenta con ese correo, te enviamos un enlace para restablecer tu contraseña.', 'success');
  });

  document.querySelector('#btn-resend').addEventListener('click', async () => {
    try {
      await emailVerification();
      showToast('Te reenviamos el correo de verificación.', 'success');
    } catch (error) {
      showToast(authErrorMessage(error.code), 'error');
    }
  });

  document.querySelector('#btn-verify-ok').addEventListener('click', () => closeDialog(verifyDialog));
  verifyDialog.addEventListener('close', () => {
    if (pendingVerification) {
      pendingVerification = false;
      signOutQuietly();
    }
  });

  btnGoogle.addEventListener('click', async () => {
    setLoading(btnGoogle, true);
    try {
      const { user } = await signUpWithGmail();
      await goHome(user);
    } catch (error) {
      const message = authErrorMessage(error.code);
      if (message) showToast(message, 'error');
    } finally {
      setLoading(btnGoogle, false);
    }
  });
};
