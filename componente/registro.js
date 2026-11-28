import {
  signUpWithEmail,
  emailVerification,
  completeUserInfo,
  signOutQuietly,
} from '../firebaseconfig/auth.js';
import { userInfoFirestore } from '../firebaseconfig/post.js';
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

export const registroview = () => {
  const registro = /* html */`
    <div class="auth__card">
      <a class="auth__back" href="#">${icons.arrowLeft}<span>Volver</span></a>
      <img class="auth__logo" src="imagenes/titulo.png" alt="Patitas Preciosas">
      <h1 class="auth__title">Crea tu cuenta</h1>
      <p class="auth__subtitle">Únete a la comunidad que cuida a los animales.</p>

      <form class="form register" novalidate>
        <div class="field">
          <label for="userName">Nombre</label>
          <div class="field__control field__control--icon">
            <span class="field__icon">${icons.user}</span>
            <input class="input userName" type="text" id="userName" autocomplete="name" maxlength="40" placeholder="¿Cómo te llamamos?" aria-describedby="alertName" required>
          </div>
          <span id="alertName" class="field__error" aria-live="polite"></span>
        </div>

        <div class="field">
          <label for="userEmail">Correo electrónico</label>
          <div class="field__control field__control--icon">
            <span class="field__icon">${icons.mail}</span>
            <input class="input email" type="email" id="userEmail" autocomplete="email" inputmode="email" placeholder="tucorreo@ejemplo.com" aria-describedby="alertEmail" required>
          </div>
          <span id="alertEmail" class="field__error" aria-live="polite"></span>
        </div>

        <div class="field">
          <label for="userPassword">Contraseña</label>
          <div class="field__control field__control--icon field__control--toggle">
            <span class="field__icon">${icons.lock}</span>
            <input class="input password" type="password" id="userPassword" autocomplete="new-password" placeholder="Mínimo 6 caracteres" aria-describedby="alertPassword" required>
            <button type="button" class="icon-btn field__toggle" data-toggle-password aria-label="Mostrar contraseña" aria-pressed="false"></button>
          </div>
          <span id="alertPassword" class="field__error" aria-live="polite"></span>
        </div>

        <div class="field">
          <label for="userConfirmPassword">Confirmar contraseña</label>
          <div class="field__control field__control--icon">
            <span class="field__icon">${icons.lock}</span>
            <input class="input confirmarPassword" type="password" id="userConfirmPassword" autocomplete="new-password" placeholder="Repite tu contraseña" aria-describedby="alertConfirmPassword" required>
          </div>
          <span id="alertConfirmPassword" class="field__error" aria-live="polite"></span>
        </div>

        <button class="btn btn--primary btn--block" id="btn-registrar" type="submit">Registrarme</button>
      </form>

      <p class="auth__switch">¿Ya tienes una cuenta? <a href="#/login">Inicia sesión</a></p>
    </div>

    <dialog class="modal modal--sm" id="successDialog" aria-labelledby="successTitle">
      <div class="modal__box modal__box--center">
        <img class="modal__img" src="imagenes/verificacion.jpg" alt="">
        <h2 class="modal__title" id="successTitle">¡Revisa tu correo!</h2>
        <p class="modal__text">Te enviamos un enlace de verificación. Confírmalo para poder iniciar sesión.</p>
        <div class="modal__actions">
          <button type="button" class="btn btn--primary modalButton" id="btn-success-ok">Ir a iniciar sesión</button>
        </div>
      </div>
    </dialog>`;

  const sectionRegistro = document.createElement('section');
  sectionRegistro.classList.add('auth');
  sectionRegistro.innerHTML = registro;
  return sectionRegistro;
};

export const registroDom = () => {
  const form = document.querySelector('form.register');
  const btnRegistrar = document.querySelector('#btn-registrar');
  const successDialog = document.querySelector('#successDialog');

  const usernameInput = document.querySelector('#userName');
  const emailInput = document.querySelector('#userEmail');
  const passwordInput = document.querySelector('#userPassword');
  const confirmPasswordInput = document.querySelector('#userConfirmPassword');

  const alertName = document.querySelector('#alertName');
  const alertEmail = document.querySelector('#alertEmail');
  const alertPassword = document.querySelector('#alertPassword');
  const alertConfirmPassword = document.querySelector('#alertConfirmPassword');

  bindPasswordToggle(form);

  // Devuelve true si el campo está bien; si no, muestra el mensaje debajo del campo
  const check = (condition, alertEl, message) => {
    if (condition) {
      hideError(alertEl);
    } else {
      showError(alertEl, message);
    }
    return condition;
  };

  const validate = () => {
    const name = usernameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const confirm = confirmPasswordInput.value;
    // Se evalúan TODOS los campos para marcar todos los errores a la vez
    const results = [
      validateEmpty(name, alertName, 'Ingresa tu nombre')
        && check(name.length >= 2, alertName, 'El nombre debe tener al menos 2 letras'),
      validateEmpty(email, alertEmail, 'Ingresa tu correo electrónico')
        && check(isValidEmail(email), alertEmail, 'Ingresa un correo válido'),
      validateEmpty(password, alertPassword, 'Ingresa tu contraseña')
        && check(password.length >= 6, alertPassword, 'La contraseña debe tener al menos 6 caracteres'),
      validateEmpty(confirm, alertConfirmPassword, 'Confirma tu contraseña')
        && check(confirm === password, alertConfirmPassword, 'Las contraseñas no coinciden'),
    ];
    return results.every(Boolean);
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!validate()) return;

    const name = usernameInput.value.trim();
    setLoading(btnRegistrar, true);
    try {
      const { user } = await signUpWithEmail(emailInput.value.trim(), passwordInput.value);
      await completeUserInfo({ displayName: name });
      try {
        await userInfoFirestore(user.uid, {
          uid: user.uid,
          email: user.email,
          name,
          photo: null,
          bio: '',
        });
      } catch (error) {
        // Si falla, ensureUserDoc lo vuelve a crear en el primer inicio de sesión
      }
      await emailVerification();
      await signOutQuietly(); // la cuenta se usa recién cuando verifique su correo
      openDialog(successDialog);
    } catch (error) {
      const message = authErrorMessage(error.code);
      if (error.code === 'auth/email-already-in-use' || error.code === 'auth/invalid-email') {
        showError(alertEmail, message);
      } else if (error.code === 'auth/weak-password') {
        showError(alertPassword, message);
      } else {
        showToast(message, 'error');
      }
    } finally {
      setLoading(btnRegistrar, false);
    }
  });

  [[usernameInput, alertName], [emailInput, alertEmail], [passwordInput, alertPassword],
    [confirmPasswordInput, alertConfirmPassword]].forEach(([input, alertEl]) => {
    input.addEventListener('input', () => hideError(alertEl));
  });

  const goToLogin = () => {
    closeDialog(successDialog);
    window.location.hash = '#/login';
  };
  document.querySelector('#btn-success-ok').addEventListener('click', goToLogin);
  successDialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    goToLogin();
  });
};
