import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile,
  signOut,
  onAuthStateChanged,
// eslint-disable-next-line import/no-unresolved
} from 'https://www.gstatic.com/firebasejs/9.9.1/firebase-auth.js';

import { app } from './firebase.js';

// Inicializando la autenticacion
export const auth = getAuth(app);
const provider = new GoogleAuthProvider();

// eslint-disable-next-line max-len
export const signUpWithEmail = (email, password) => createUserWithEmailAndPassword(auth, email, password);

// eslint-disable-next-line max-len
export const logInWithEmail = (email, password) => signInWithEmailAndPassword(auth, email, password);

export const signUpWithGmail = () => signInWithPopup(auth, provider);

export const emailVerification = () => sendEmailVerification(auth.currentUser);

export const resetPassword = (email) => sendPasswordResetEmail(auth, email);

export const getCurrentUser = () => auth.currentUser;

// eslint-disable-next-line max-len
export const completeUserInfo = (userInformation) => updateProfile(auth.currentUser, userInformation);

// Cierra la sesión sin cambiar de pantalla
export const signOutQuietly = () => signOut(auth);

export const logOut = () => signOut(auth).then(() => {
  window.location.hash = '';
});

// Firebase tarda un instante en recuperar la sesión al recargar la página.
// Hasta entonces auth.currentUser es null aunque la persona SÍ haya iniciado sesión
// (por eso antes "#/home" se rompía al presionar F5). Con esto esperamos ese instante.
let authReady = false;
const authReadyPromise = new Promise((resolve) => {
  onAuthStateChanged(auth, () => {
    authReady = true;
    resolve();
  });
});

export const waitForAuth = async () => {
  if (!authReady) await authReadyPromise;
  return auth.currentUser;
};

export { GoogleAuthProvider, onAuthStateChanged };
