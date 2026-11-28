import { components } from '../componente/componentes.js';
import { waitForAuth } from '../firebaseconfig/auth.js';

// Pantallas que requieren sesión iniciada y correo verificado
const PRIVATE_ROUTES = ['#/home', '#/profile', '#/servicio'];
// Pantallas para quien AÚN no inició sesión (si ya la tiene, lo mandamos al inicio)
const PUBLIC_ROUTES = ['', '#/login', '#/registro'];

const TITLES = {
  '': 'Patitas Preciosas',
  '#/login': 'Iniciar sesión · Patitas Preciosas',
  '#/registro': 'Crear cuenta · Patitas Preciosas',
  '#/home': 'Inicio · Patitas Preciosas',
  '#/profile': 'Mi perfil · Patitas Preciosas',
  '#/servicio': 'Veterinarias · Patitas Preciosas',
};

let cleanup = null; // función para soltar listeners de la pantalla anterior
let navigation = 0; // evita que dos navegaciones rápidas se pisen

// '#', '#/' y '' son la misma pantalla de bienvenida
const normalize = (route) => (route === '#' || route === '#/' ? '' : route);

// Sirve para cambiar de vistas
const changeView = async (rawRoute) => {
  const route = normalize(rawRoute);
  navigation += 1;
  const current = navigation;

  // Creamos variable del contenedor general
  const container = document.querySelector('#contenedor');

  // Antes de pintar: cancelamos lo de la pantalla anterior (listeners de Firestore, timers)
  if (cleanup) {
    cleanup();
    cleanup = null;
  }

  // Esperamos a que Firebase recupere la sesión (si no, F5 en #/home rompía la app)
  const user = await waitForAuth();
  if (current !== navigation) return route; // el usuario ya navegó a otra pantalla

  const isLoggedIn = Boolean(user && user.emailVerified);

  // Guardia de rutas: antes cualquiera podía abrir #/home escribiendo la URL
  if (PRIVATE_ROUTES.indexOf(route) !== -1 && !isLoggedIn) {
    window.location.hash = '#/login';
    return route;
  }
  if (PUBLIC_ROUTES.indexOf(route) !== -1 && isLoggedIn) {
    window.location.hash = '#/home';
    return route;
  }

  // Limpia la pantalla
  container.innerHTML = '';

  // Asignando los componentes a las rutas
  let result;
  switch (route) {
    case '':
      container.appendChild(components.welcome());
      break;
    case '#/login':
      container.appendChild(components.login());
      result = components.loginF();
      break;
    case '#/registro':
      container.appendChild(components.registro());
      result = components.registroF();
      break;
    case '#/home':
      container.appendChild(components.home());
      result = components.homeF();
      break;
    case '#/profile':
      container.appendChild(components.profile());
      result = components.profileF();
      break;
    case '#/servicio':
      container.appendChild(components.servicio());
      result = components.servicioF();
      break;
    default:
      // Antes no había caso para rutas desconocidas y quedaba la pantalla en blanco
      container.appendChild(components.notFound());
      break;
  }

  cleanup = typeof result === 'function' ? result : null;
  document.title = TITLES[route] || 'Página no encontrada · Patitas Preciosas';
  window.scrollTo(0, 0);
  container.focus({ preventScroll: true });

  return route;
};

export { changeView };
