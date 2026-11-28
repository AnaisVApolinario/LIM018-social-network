import {
  getFirestore,
  getDocs,
  collection,
  addDoc,
  getDoc,
  doc,
  onSnapshot,
  deleteDoc,
  updateDoc,
  setDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  arrayUnion,
  arrayRemove,
  deleteField,
// eslint-disable-next-line import/no-unresolved
} from 'https://www.gstatic.com/firebasejs/9.9.1/firebase-firestore.js';
import { app } from './firebase.js';

const db = getFirestore(app);

/* ------------------------------ Usuarios ------------------------------ */

export const userInfo = (email, uid, name) => addDoc(collection(db, 'usuarios'), {
  email,
  uid,
  name,
});

// merge: true => actualiza solo los campos enviados y NO borra el resto
// (antes, iniciar sesión con Google pisaba el nombre/foto que la persona hubiera editado).
export const userInfoFirestore = (uid, infoUser) => setDoc(doc(db, 'usuarios', uid), infoUser, { merge: true });

export const getUser = (id) => getDoc(doc(db, 'usuarios', id));

// Memoria para no pedir el mismo usuario una y otra vez
const userCache = new Map();

export const invalidateUser = (id) => userCache.delete(id);

// Devuelve un Map uid -> datos del usuario para los ids pedidos
export const getUsers = async (ids) => {
  const missing = ids.filter((id) => id && !userCache.has(id));
  await Promise.all(missing.map(async (id) => {
    try {
      const snap = await getDoc(doc(db, 'usuarios', id));
      userCache.set(id, snap.exists() ? snap.data() : null);
    } catch (error) {
      // Si falla, la publicación usa los datos de respaldo que trae guardados
    }
  }));
  const result = new Map();
  ids.forEach((id) => {
    const user = userCache.get(id);
    if (user) result.set(id, user);
  });
  return result;
};

// Crea el documento del usuario si todavía no existe (cuentas antiguas o primer login con Google)
export const ensureUserDoc = async (user) => {
  const ref = doc(db, 'usuarios', user.uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, {
      uid: user.uid,
      email: user.email,
      name: user.displayName || (user.email || '').split('@')[0] || 'Usuario',
      photo: user.photoURL || null,
      bio: '',
    });
    userCache.delete(user.uid);
  }
};

export const updateUserDoc = (uid, data) => userInfoFirestore(uid, data);

/* ----------------------------- Publicaciones ----------------------------- */

export const getPosts = () => getDocs(collection(db, 'post'));

export const getPost = (id) => getDoc(doc(db, 'post', id));

export const createPost = (post) => addDoc(collection(db, 'post'), post);

/**
 * Escucha las publicaciones en tiempo real.
 * Devuelve la función para DEJAR de escuchar (hay que llamarla al salir de la pantalla;
 * antes nunca se cancelaba y los listeners se acumulaban).
 * @param {Function} callback recibe el snapshot completo
 * @param {{userId?: string, max?: number, onError?: Function}} options
 */
export const onGetPosts = (callback, { userId = null, max = 20, onError } = {}) => {
  const queryPost = userId
    ? query(collection(db, 'post'), where('userId', '==', userId))
    : query(collection(db, 'post'), orderBy('time', 'desc'), limit(max));
  return onSnapshot(queryPost, callback, onError);
};

export const deletePost = (id) => deleteDoc(doc(db, 'post', id));

export const updatePost = (id, post) => updateDoc(doc(db, 'post', id), post);

// Edita texto y foto (image vacío/null => se elimina la foto)
export const updatePostContent = (id, { content, image }) => updateDoc(doc(db, 'post', id), {
  content,
  image: image || deleteField(),
  edited: true,
});

// arrayUnion/arrayRemove son atómicos: dos personas dando "me gusta" al mismo tiempo
// ya no se pisan (antes se leía el array, se modificaba y se volvía a escribir).
export const toggleLike = (id, uid, alreadyLiked) => updateDoc(doc(db, 'post', id), {
  likes: alreadyLiked ? arrayRemove(uid) : arrayUnion(uid),
});

export const serverTime = serverTimestamp();
