const MAX_INPUT_BYTES = 10 * 1024 * 1024; // máximo que aceptamos del usuario (antes de comprimir)
const MAX_OUTPUT_CHARS = 700000; // tope de la foto ya comprimida (< 1 MiB de Firestore)
const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];

const loadImage = (file) => new Promise((resolve, reject) => {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    URL.revokeObjectURL(url);
    resolve(img);
  };
  img.onerror = () => {
    URL.revokeObjectURL(url);
    reject(new Error('No pudimos leer esa imagen. Prueba con otra.'));
  };
  img.src = url;
});

const draw = (img, maxSize, quality) => {
  const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  const ctx = canvas.getContext('2d');
  // Fondo blanco para que los PNG con transparencia no se vean negros al pasar a JPG
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', quality);
};

/**
 * Valida, reduce y comprime una imagen.
 * @param {File} file archivo elegido en <input type="file">
 * @param {{maxSize?: number, quality?: number}} options lado mayor en px y calidad JPG (0-1)
 * @returns {Promise<string>} data URL (image/jpeg) lista para guardar en Firestore
 */
export const compressImage = async (file, { maxSize = 1080, quality = 0.78 } = {}) => {
  if (!file || ACCEPTED.indexOf(file.type) === -1) {
    throw new Error('Elige una imagen JPG, PNG o WEBP.');
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error('La imagen pesa más de 10 MB. Elige una más liviana.');
  }
  const img = await loadImage(file);
  let size = maxSize;
  let q = quality;
  let result = draw(img, size, q);
  // Si aún es muy pesada, vamos reduciendo tamaño y calidad (máximo 5 intentos)
  for (let attempt = 0; attempt < 5 && result.length > MAX_OUTPUT_CHARS; attempt += 1) {
    size = Math.round(size * 0.8);
    q = Math.max(0.5, q - 0.08);
    result = draw(img, size, q);
  }
  if (result.length > MAX_OUTPUT_CHARS) {
    throw new Error('No logramos reducir la imagen lo suficiente. Prueba con otra.');
  }
  return result;
};
