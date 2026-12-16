'use client';

import { useRef, useState } from 'react';
import { useT } from '@/i18n/client';
import { uploadBrandImageRequest } from '@/api/settings';

// Limites iguales a las del servidor (src/libs/brandUploads.js)
const MAX_BYTES = { logoLight: 2, logoDark: 2, favicon: 0.5, ogImage: 3, hero: 6 };
const MAX_DIM = { logoLight: 800, logoDark: 800, favicon: 256, ogImage: 1600, hero: 2000 };
const RASTER_ONLY = ['hero', 'ogImage'];

// Reduce las fotos grandes en el navegador antes de enviarlas (JPG para fotos, PNG para logos con transparencia)
async function prepare(file, kind) {
  const type = file.type;
  const raster = ['image/png', 'image/jpeg', 'image/webp'].includes(type);
  if (!raster) return file; // svg, gif, ico: se envian tal cual (el servidor los valida)
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const max = MAX_DIM[kind];
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    if (k === 1 && file.size <= MAX_BYTES[kind] * 1024 * 1024) return file;
    const w = Math.max(1, Math.round(img.naturalWidth * k));
    const h = Math.max(1, Math.round(img.naturalHeight * k));
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d');
    const photo = RASTER_ONLY.includes(kind);
    if (photo) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); }
    ctx.drawImage(img, 0, 0, w, h);
    const mime = photo ? 'image/jpeg' : 'image/png';
    const blob = await new Promise((res) => canvas.toBlob(res, mime, 0.86));
    return blob || file;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Selector de imagen de la marca: envia el archivo al servidor y devuelve su URL con onChange(url).
 * value vacio => se usa la imagen por defecto de la web (defaultSrc, solo para la vista previa).
 */
export default function BrandImageUpload({ kind, value, onChange, defaultSrc = '', dark = false, accept }) {
  const t = useT('admin');
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    setBusy(true);
    try {
      const ready = await prepare(file, kind);
      if (ready.size > MAX_BYTES[kind] * 1024 * 1024) throw new Error(t('brand.img.tooBig', { max: MAX_BYTES[kind] }));
      const res = await uploadBrandImageRequest(kind, ready);
      onChange(res.data.url);
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || t('brand.img.error'));
    } finally {
      setBusy(false);
    }
  };

  const shown = value || defaultSrc;
  return (
    <div className='a-bimg'>
      <div className={`a-bimg-pv ${dark ? 'dark' : ''}`}>
        {shown ? <img src={shown} alt='' /> : <span className='a-muted'>{t('brand.img.none')}</span>}
      </div>
      <div className='a-bimg-act'>
        <input ref={input} type='file' accept={accept} onChange={pick} hidden />
        <button type='button' className='a-btn' onClick={() => input.current?.click()} disabled={busy}>
          {busy ? t('brand.img.uploading') : value ? t('brand.img.change') : t('brand.img.upload')}
        </button>
        {value && <button type='button' className='a-btn' onClick={() => { setError(''); onChange(''); }} disabled={busy}>{t('brand.img.default')}</button>}
        <span className='a-muted' style={{ fontSize: 12 }}>{value ? t('brand.img.custom') : t('brand.img.usingDefault')}</span>
        {error && <span style={{ color: 'var(--a-bad)', fontSize: 12.5 }}>{error}</span>}
      </div>
    </div>
  );
}
