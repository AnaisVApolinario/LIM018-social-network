import { icons } from '../lib/icons.js';
import { compressImage } from '../lib/images.js';

// HTML del selector de foto. inputId debe ser único en la pantalla
// (antes había varios id="fichero" repetidos, lo cual es HTML inválido).
export const imagePickerHTML = (inputId) => `
  <div class="image-picker" data-image-picker>
    <input class="sr-only" type="file" id="${inputId}" accept="image/jpeg,image/png,image/webp" data-image-input>
    <label for="${inputId}" class="btn btn--soft btn--sm">${icons.image}<span data-image-label>Agregar foto</span></label>
    <div class="image-picker__preview" data-image-preview hidden>
      <img alt="Vista previa de la foto elegida" data-image-img>
      <button type="button" class="icon-btn icon-btn--floating" data-image-remove aria-label="Quitar foto">${icons.close}</button>
    </div>
    <p class="field__error" data-image-error role="alert"></p>
  </div>`;

// Conecta el selector: al elegir un archivo lo comprime y muestra la vista previa
export const createImagePicker = (root, options = {}) => {
  const input = root.querySelector('[data-image-input]');
  const preview = root.querySelector('[data-image-preview]');
  const img = root.querySelector('[data-image-img]');
  const label = root.querySelector('[data-image-label]');
  const removeBtn = root.querySelector('[data-image-remove]');
  const errorEl = root.querySelector('[data-image-error]');
  let value = null;

  const render = () => {
    preview.hidden = !value;
    img.src = value || '';
    label.textContent = value ? 'Cambiar foto' : 'Agregar foto';
  };

  const set = (newValue) => {
    value = newValue || null;
    errorEl.textContent = '';
    render();
    if (options.onChange) options.onChange(value);
  };

  input.addEventListener('change', async () => {
    const file = input.files && input.files[0];
    if (!file) return;
    label.textContent = 'Procesando…';
    try {
      set(await compressImage(file, options));
    } catch (error) {
      errorEl.textContent = error.message;
      render();
    }
    input.value = ''; // permite volver a elegir el mismo archivo
  });

  removeBtn.addEventListener('click', () => set(null));

  return { get: () => value, set, reset: () => set(null) };
};
