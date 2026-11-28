import { icons } from '../lib/icons.js';

// Patitas decorativas del fondo (solo adorno: aria-hidden).
const PAWS = Array.from({ length: 8 }, () => `<span class="welcome__paw">${icons.paw}</span>`).join('');
export const welcomeView = () => {
  const welcome = /* html */`
     <div class="welcome__bg" aria-hidden="true">${PAWS}</div>

    <div class="welcome__hero">
      <img class="welcome__mark" src="imagenes/logo-marca.png" alt="Un perro y un gato abrazados">
      <img class="welcome__wordmark" src="imagenes/titulo-blanco.png" alt="Patitas Preciosas">
    </div>

    <div class="welcome__copy">
      <h1 class="welcome__title">¡Somos una comunidad de <span class="welcome__hl">animalistas</span>!</h1>
      <p class="welcome__tagline">Tú puedes cambiar su destino.</p>

      <ul class="welcome__chips">
        <li>${icons.heart}<span>Adopta</span></li>
        <li>${icons.image}<span>Comparte</span></li>
        <li>${icons.pin}<span>Veterinarias</span></li>
      </ul>

      <div class="welcome__cta">
        <a class="btn btn--light btn--lg" href="#/login">Iniciar sesión</a>
        <a class="btn btn--ghost-light btn--lg" href="#/registro">Regístrate</a>
      </div>
    </div>`;
  const sectionWelcome = document.createElement('section');
  sectionWelcome.classList.add('welcome');
  sectionWelcome.innerHTML = welcome;
  return sectionWelcome;
};
