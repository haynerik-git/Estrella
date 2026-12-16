import api from '../api/axios';

// Las fotos de las villas se suben al servidor propio (POST /api/houses/upload-image, solo administradores).
const MAX_DIM = 2000; // lado maximo en pixeles: las fotos grandes se reducen en el navegador
const MAX_BYTES = 8 * 1024 * 1024; // igual que el servidor
const OK_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export class UploadError extends Error {
  constructor(failed, urls) {
    super('upload failed');
    this.failed = failed; // [{ name, code: 'format' | 'size' | 'server' | 'auth' }]
    this.urls = urls; // las que si se subieron
  }
}

// Reduce la foto (JPG, calidad 0.86) si es mas grande de lo necesario; si ya es pequena se envia tal cual
async function prepare(file) {
  const src = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
    const k = Math.min(1, MAX_DIM / Math.max(img.naturalWidth, img.naturalHeight));
    if (k === 1 && file.size <= 3 * 1024 * 1024) return file;
    const w = Math.max(1, Math.round(img.naturalWidth * k));
    const h = Math.max(1, Math.round(img.naturalHeight * k));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    const blob = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', 0.86));
    return blob && blob.size < file.size ? blob : file;
  } finally {
    URL.revokeObjectURL(src);
  }
}

/**
 * Sube las fotos una a una y devuelve sus URL (en el mismo orden).
 * Si alguna falla lanza UploadError (con `failed` y las `urls` ya subidas) para NO guardar la villa a medias.
 */
export const uploadImage = async (files, onProgress) => {
  const list = Array.from(files || []);
  const urls = [];
  const failed = [];
  for (let i = 0; i < list.length; i++) {
    const file = list[i];
    onProgress?.(i, list.length);
    if (!OK_TYPES.includes(file.type)) { failed.push({ name: file.name, code: 'format' }); continue; }
    try {
      const ready = await prepare(file);
      if (ready.size > MAX_BYTES) { failed.push({ name: file.name, code: 'size' }); continue; }
      const res = await api.post('/houses/upload-image', ready, { headers: { 'Content-Type': ready.type || file.type } });
      urls.push(res.data.url);
    } catch (error) {
      const status = error?.response?.status;
      failed.push({ name: file.name, code: status === 413 ? 'size' : status === 415 ? 'format' : status === 401 || status === 403 ? 'auth' : 'server' });
    }
  }
  onProgress?.(list.length, list.length);
  if (failed.length) throw new UploadError(failed, urls);
  return urls;
};

// Texto traducido del error (t = traductor del namespace 'admin')
export const describeUploadError = (err, t) => {
  if (!(err instanceof UploadError)) return t('ep.upl.server');
  return t('ep.upl.failed', { items: err.failed.map((f) => `${f.name} (${t(`ep.upl.${f.code}`)})`).join(', ') });
};
