import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';

// Carpeta de archivos subidos desde el panel. Configurable con UPLOADS_DIR (haga copia de seguridad de ella).
export const UPLOAD_DIR = path.resolve(process.env.UPLOADS_DIR || path.join(process.cwd(), 'uploads'));
export const BRAND_DIR = path.join(UPLOAD_DIR, 'brand');
export const PUBLIC_PREFIX = '/api/uploads/brand/';

// Tamano maximo por tipo de imagen (bytes) y formatos aceptados
export const LIMITS = {
  logoLight: 2 * 1024 * 1024,
  logoDark: 2 * 1024 * 1024,
  favicon: 512 * 1024,
  ogImage: 3 * 1024 * 1024,
  hero: 6 * 1024 * 1024,
};
const RASTER_ONLY = new Set(['hero', 'ogImage']); // sin SVG ni ICO: se usan como fondo / en redes sociales
const ICO_ALLOWED = new Set(['favicon']);

const startsWith = (buf, bytes, offset = 0) => bytes.every((b, i) => buf[offset + i] === b);

// Detecta el formato por el CONTENIDO (no por la extension ni el Content-Type que envie el navegador)
export function detectImage(buf, kind) {
  if (!Buffer.isBuffer(buf) || buf.length < 12) return null;
  if (startsWith(buf, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'png';
  if (startsWith(buf, [0xff, 0xd8, 0xff])) return 'jpg';
  if (startsWith(buf, [0x52, 0x49, 0x46, 0x46]) && startsWith(buf, [0x57, 0x45, 0x42, 0x50], 8)) return 'webp';
  if (startsWith(buf, [0x47, 0x49, 0x46, 0x38]) && !RASTER_ONLY.has(kind)) return 'gif';
  if (startsWith(buf, [0x00, 0x00, 0x01, 0x00]) && ICO_ALLOWED.has(kind)) return 'ico';
  if (!RASTER_ONLY.has(kind)) {
    const head = buf.subarray(0, Math.min(buf.length, 2048)).toString('utf8').replace(/^﻿/, '').trimStart();
    if (/^(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*(<!DOCTYPE svg[^>]*>\s*)?<svg[\s>]/i.test(head) && isSafeSvg(buf.toString('utf8'))) return 'svg';
  }
  return null;
}

// Un SVG es XML con posibilidad de scripts: solo se acepta si no contiene nada ejecutable ni referencias externas
export function isSafeSvg(text) {
  if (text.length > 2 * 1024 * 1024) return false;
  const lower = text.toLowerCase();
  if (/<\s*(script|foreignobject|iframe|object|embed|audio|video|animate|set|handler|use\b[^>]*href\s*=\s*["']?https?:)/.test(lower)) return false;
  if (/\son[a-z]+\s*=/.test(lower)) return false; // onload=, onclick=...
  if (/(javascript|vbscript|data\s*:\s*text\/html)/.test(lower)) return false;
  if (/<!entity|<!doctype[^>]*\[/.test(lower)) return false; // entidades externas (XXE)
  if (/(xlink:)?href\s*=\s*["']\s*(https?:)?\/\//.test(lower)) return false; // imagenes/recursos externos
  if (/@import|url\(\s*["']?\s*(https?:)?\/\//.test(lower)) return false;
  return true;
}

export async function saveBrandImage(kind, buf) {
  const ext = detectImage(buf, kind);
  if (!ext) return null;
  await fs.mkdir(BRAND_DIR, { recursive: true });
  const hash = crypto.createHash('sha1').update(buf).digest('hex').slice(0, 12);
  const file = `${kind}-${hash}.${ext}`;
  await fs.writeFile(path.join(BRAND_DIR, file), buf);
  return `${PUBLIC_PREFIX}${file}`;
}

// Borra los archivos de la marca que ya no se usan (y tienen mas de 24 h, para no tocar una subida reciente aun sin guardar)
export async function cleanupBrandFiles(brand) {
  try {
    const used = new Set(
      ['logoLight', 'logoDark', 'favicon', 'ogImage']
        .map((k) => brand?.[k])
        .concat(brand?.hero?.image)
        .filter((u) => typeof u === 'string' && u.startsWith(PUBLIC_PREFIX))
        .map((u) => path.basename(u))
    );
    const files = await fs.readdir(BRAND_DIR).catch(() => []);
    const limit = Date.now() - 24 * 60 * 60 * 1000;
    for (const f of files) {
      if (used.has(f)) continue;
      const full = path.join(BRAND_DIR, f);
      const st = await fs.stat(full).catch(() => null);
      if (st && st.isFile() && st.mtimeMs < limit) await fs.unlink(full).catch(() => {});
    }
  } catch (error) {
    console.error('[brand] limpieza de archivos:', error?.message);
  }
}
