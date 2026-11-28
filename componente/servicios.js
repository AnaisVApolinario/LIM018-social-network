import { getCurrentUser } from '../firebaseconfig/auth.js';
import { icons } from '../lib/icons.js';
import {
  escapeHTML,
  openDialog,
  closeDialog,
  closeOnBackdrop,
} from './utils.js';
import { topBar, bottomNav } from './nav.js';

const VETS = [
  {
    id: 'refiasa',
    name: 'Veterinaria Refiasa',
    district: 'Puente Piedra',
    address: 'Av. la Victoria 345, Puente Piedra 15118',
    phone: '926 644 893',
  },
  {
    id: 'covida',
    name: 'Veterinaria Covida',
    district: 'Los Olivos',
    address: 'Av. Carlos Izaguirre 1147, Los Olivos 15301',
    phone: '015217961',
  },
];

const vetCard = (vet) => `
  <li>
    <button type="button" class="vet-card" data-id="${vet.id}">
      <span class="vet-card__icon">${icons.pin}</span>
      <span class="vet-card__body">
        <span class="vet-card__name">${escapeHTML(vet.name)}</span>
        <span class="vet-card__place">${escapeHTML(vet.district)}</span>
      </span>
      <span class="vet-card__go" aria-hidden="true">›</span>
    </button>
  </li>`;

export const servicioView = () => {
  const servicios = /* html */ `
    ${topBar(getCurrentUser())}
    <div class="page">
      <div>
        <h1 class="page-title">Veterinarias cercanas</h1>
        <p class="page-subtitle">Encuentra atención para tu mascota o para un animalito rescatado.</p>
      </div>

      <div class="field">
        <label for="vetSearch" class="sr-only">Buscar veterinaria o distrito</label>
        <div class="field__control field__control--icon">
          <span class="field__icon">${icons.search}</span>
          <input class="input" type="search" id="vetSearch" placeholder="Buscar por nombre o distrito" autocomplete="off">
        </div>
      </div>

      <ul class="vet-list serviciosContainer" id="vetList">${VETS.map(vetCard).join('')}</ul>
      <p class="empty-inline" id="vetEmpty" hidden>No encontramos veterinarias con esa búsqueda.</p>
    </div>

    <dialog class="modal" id="vetDialog" aria-labelledby="vetTitle">
      <div class="modal__box">
        <div class="modal__header">
          <h2 class="modal__title" id="vetTitle"></h2>
          <button type="button" class="icon-btn" id="vetClose" aria-label="Cerrar">${icons.close}</button>
        </div>
        <div id="vetDetails" class="vet-details"></div>
      </div>
    </dialog>

    ${bottomNav('#/servicio')}`;

  const sectionServicios = document.createElement('section');
  sectionServicios.innerHTML = servicios;
  sectionServicios.classList.add('app');
  return sectionServicios;
};

const vetDetailsHTML = (vet) => {
  if (!vet.address && !vet.phone) {
    return '<p class="modal__text">Aún no tenemos más datos de esta veterinaria.</p>';
  }
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${vet.name} ${vet.address}`)}`;
  return `
    ${vet.address ? `
    <div class="vet-details__row">
      <span class="vet-details__icon">${icons.pin}</span>
      <div><strong>Dirección</strong><p>${escapeHTML(vet.address)}</p></div>
    </div>` : ''}
    ${vet.phone ? `
    <div class="vet-details__row">
      <span class="vet-details__icon">${icons.phone}</span>
      <div><strong>Teléfono</strong><p>${escapeHTML(vet.phone)}</p></div>
    </div>` : ''}
    <div class="modal__actions">
      ${vet.address ? `<a class="btn btn--outline" href="${mapUrl}" target="_blank" rel="noopener noreferrer">Ver en el mapa</a>` : ''}
      ${vet.phone ? `<a class="btn btn--primary" href="tel:${vet.phone.replace(/\s/g, '')}">${icons.phone}<span>Llamar</span></a>` : ''}
    </div>`;
};

export const servicioDom = () => {
  const list = document.querySelector('#vetList');
  const search = document.querySelector('#vetSearch');
  const empty = document.querySelector('#vetEmpty');
  const dialog = document.querySelector('#vetDialog');

  // Antes el modal siempre mostraba "Veterinaria Refiasa" sin importar cuál tocabas
  list.addEventListener('click', (event) => {
    const card = event.target.closest('.vet-card');
    if (!card) return;
    const vet = VETS.find((item) => item.id === card.dataset.id);
    document.querySelector('#vetTitle').textContent = vet.name;
    document.querySelector('#vetDetails').innerHTML = vetDetailsHTML(vet);
    openDialog(dialog);
  });

  search.addEventListener('input', () => {
    const term = search.value.trim().toLowerCase();
    const matches = VETS.filter((vet) => `${vet.name} ${vet.district}`.toLowerCase().includes(term));
    list.innerHTML = matches.map(vetCard).join('');
    empty.hidden = matches.length > 0;
  });

  document.querySelector('#vetClose').addEventListener('click', () => closeDialog(dialog));
  closeOnBackdrop(dialog);
};
