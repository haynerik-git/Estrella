import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { UPLOAD_DIR, detectImage } from './brandUploads.js';

// Fotos de las villas subidas desde el panel. Carpeta: <UPLOADS_DIR>/houses
export const HOUSES_DIR = path.join(UPLOAD_DIR, 'houses');
export const HOUSES_PREFIX = '/api/uploads/houses/';
export const HOUSE_IMAGE_MAX = 8 * 1024 * 1024; // el navegador ya las reduce (max. 2000 px)
export const HOUSE_FILE_RE = /^house-[a-f0-9]{12}\.(png|jpg|webp)$/;

// Solo JPG, PNG o WebP (se detecta por el contenido, no por la extension)
export async function saveHouseImage(buf) {
  const ext = detectImage(buf, 'hero'); // 'hero' = solo formatos raster
  if (!ext) return null;
  await fs.mkdir(HOUSES_DIR, { recursive: true });
  const hash = crypto.createHash('sha1').update(buf).digest('hex').slice(0, 12);
  const file = `house-${hash}.${ext}`;
  await fs.writeFile(path.join(HOUSES_DIR, file), buf);
  return `${HOUSES_PREFIX}${file}`;
}

/**
 * Borra las fotos subidas que ninguna villa usa ya (y con mas de 24 h, para no tocar una subida reciente
 * que aun no se ha guardado en el formulario). `usedUrls` = todas las URL de fotos de todas las villas.
 */
export async function cleanupHouseFiles(usedUrls) {
  try {
    const used = new Set(
      (usedUrls || []).filter((u) => typeof u === 'string' && u.startsWith(HOUSES_PREFIX)).map((u) => path.basename(u))
    );
    const files = await fs.readdir(HOUSES_DIR).catch(() => []);
    const limit = Date.now() - 24 * 60 * 60 * 1000;
    let removed = 0;
    for (const f of files) {
      if (!HOUSE_FILE_RE.test(f) || used.has(f)) continue;
      const full = path.join(HOUSES_DIR, f);
      const st = await fs.stat(full).catch(() => null);
      if (st && st.isFile() && st.mtimeMs < limit) {
        await fs.unlink(full).catch(() => {});
        removed += 1;
      }
    }
    return removed;
  } catch (error) {
    console.error('[houses] limpieza de fotos:', error?.message);
    return 0;
  }
}
