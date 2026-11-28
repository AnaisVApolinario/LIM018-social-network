import { icons } from '../lib/icons.js';
import { escapeHTML, safeImageSrc } from './utils.js';

const ITEMS = [
  { hash: '#/home', label: 'Inicio', icon: icons.home },
  { hash: '#/servicio', label: 'Veterinarias', icon: icons.pin },
  { hash: '#/profile', label: 'Perfil', icon: icons.user },
];

// Barra inferior con icono + texto (antes eran solo imágenes sin texto ni indicador de dónde estás)
export const bottomNav = (active) => `
  <nav class="bottom-nav" aria-label="Navegación principal">
    <div class="bottom-nav__inner">
      ${ITEMS.map((item) => `
        <a href="${item.hash}"${item.hash === active ? ' aria-current="page"' : ''}>
          <span class="bottom-nav__icon">${item.icon}</span>
          <span>${item.label}</span>
        </a>`).join('')}
    </div>
  </nav>`;

// Barra superior con el logo; a la derecha, un acceso directo al perfil
export const topBar = (user) => `
  <header class="topbar">
    <div class="topbar__inner">
      <a href="#/home" class="topbar__brand" aria-label="Patitas Preciosas, ir al inicio">
        <img class="topbar__logo" src="imagenes/titulo.png" alt="Patitas Preciosas">
      </a>
      <a href="#/profile" class="topbar__me" aria-label="Mi perfil${user && user.displayName ? `, ${escapeHTML(user.displayName)}` : ''}">
        <img class="avatar" id="topbarAvatar" src="${safeImageSrc(user && user.photoURL)}" alt="" referrerpolicy="no-referrer">
      </a>
    </div>
  </header>`;
