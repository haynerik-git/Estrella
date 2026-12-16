import express from 'express';
import { IMAGE_KINDS, FONTS_HEADING, FONTS_BODY, FONTS_SCRIPT, RADIUS, SHADOW, CARD_STYLE, CARD_IMAGE, HERO_HEIGHT, GRID_COLS, CARD_MODEL, CARD_HOVER, CARD_PHOTOS, HOME_SORT, PER_PAGE, CARD_SHOW, HOME_WHY_COUNT } from '../libs/brandOptions.js';
import { LIMITS, saveBrandImage, PUBLIC_PREFIX } from '../libs/brandUploads.js';

const LANGS = ['es', 'en', 'fr', 'de'];
const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
const bad = (message) => ({ error: message });

// Imagen permitida: archivo subido desde el panel, imagen incluida en la web (/assets/...) o URL https
const IMG_PATH = /^[a-zA-Z0-9][a-zA-Z0-9._\-\/]*$/;
export function cleanImageUrl(value) {
  const v = String(value ?? '').trim();
  if (!v) return { value: '' };
  if (v.length > 500) return bad('La dirección de la imagen es demasiado larga');
  if (v.startsWith(PUBLIC_PREFIX)) {
    return /^[a-z0-9]+-[a-f0-9]{12}\.(png|jpg|webp|gif|ico|svg)$/.test(v.slice(PUBLIC_PREFIX.length)) ? { value: v } : bad('Imagen no válida');
  }
  if (v.startsWith('/assets/')) return IMG_PATH.test(v.slice(1)) && !v.includes('..') ? { value: v } : bad('Imagen no válida');
  if (/^https:\/\/[^\s"'<>\\]+$/i.test(v)) return { value: v };
  return bad('La imagen debe subirse desde el panel o ser una dirección https');
}

const HEX = /^#[0-9a-f]{6}$/i;
const oneOf = (list, v, label) => {
  const s = String(v ?? '').trim();
  if (!s) return { value: '' };
  return list.includes(s) ? { value: s } : bad(`Valor no permitido en ${label}`);
};

// Valida y normaliza el bloque "brand" del panel. Devuelve { update } con claves "brand.xxx" o { error }.
export function cleanBrand(input) {
  if (!input || typeof input !== 'object') return bad('Datos de marca no válidos');
  const update = {};
  const set = (path, r) => { if (r.error) throw new Error(r.error); update[`brand.${path}`] = r.value; };
  try {
    if ('name' in input) set('name', { value: clean(input.name, 60) });
    for (const l of LANGS) {
      if (input.slogan && l in input.slogan) set(`slogan.${l}`, { value: clean(input.slogan[l], 120) });
      if (input.hero?.title && l in input.hero.title) set(`hero.title.${l}`, { value: clean(input.hero.title[l], 120) });
    }
    for (const k of ['logoLight', 'logoDark', 'favicon', 'ogImage']) if (k in input) set(k, cleanImageUrl(input[k]));
    if (input.hero) {
      if ('image' in input.hero) set('hero.image', cleanImageUrl(input.hero.image));
      if ('height' in input.hero) set('hero.height', oneOf(HERO_HEIGHT, input.hero.height, 'altura'));
      if ('overlay' in input.hero) {
        const o = input.hero.overlay;
        if (o === null || o === '' || o === undefined) update['brand.hero.overlay'] = null;
        else if (Number.isInteger(Number(o)) && Number(o) >= 0 && Number(o) <= 80) update['brand.hero.overlay'] = Number(o);
        else throw new Error('El oscurecimiento debe estar entre 0 y 80');
      }
    }
    const th = input.theme;
    if (th) {
      for (const k of ['brand', 'brandDark', 'brandSoft', 'accent', 'sand']) {
        if (!(k in th)) continue;
        const v = String(th[k] ?? '').trim();
        if (v && !HEX.test(v)) throw new Error('Los colores deben tener el formato #rrggbb');
        update[`brand.theme.${k}`] = v.toLowerCase();
      }
      if ('fontHeading' in th) set('theme.fontHeading', oneOf(FONTS_HEADING, th.fontHeading, 'fuente de títulos'));
      if ('fontBody' in th) set('theme.fontBody', oneOf(FONTS_BODY, th.fontBody, 'fuente de texto'));
      if ('fontScript' in th) set('theme.fontScript', oneOf(FONTS_SCRIPT, th.fontScript, 'fuente caligráfica'));
      if ('radius' in th) set('theme.radius', oneOf(RADIUS, th.radius, 'redondeo'));
      if ('shadow' in th) set('theme.shadow', oneOf(SHADOW, th.shadow, 'sombras'));
      if ('cardStyle' in th) set('theme.cardStyle', oneOf(CARD_STYLE, th.cardStyle, 'estilo de tarjeta'));
      if ('cardImage' in th) set('theme.cardImage', oneOf(CARD_IMAGE, th.cardImage, 'formato de imagen'));
      if ('gridCols' in th) {
        const g = th.gridCols;
        if (g === null || g === '' || g === undefined) update['brand.theme.gridCols'] = null;
        else if (GRID_COLS.includes(Number(g))) update['brand.theme.gridCols'] = Number(g);
        else throw new Error('Número de columnas no permitido');
      }
    }
    // Miniaturas de la home
    const cd = input.cards;
    if (cd) {
      if ('model' in cd) set('cards.model', oneOf(CARD_MODEL, cd.model, 'modelo de tarjeta'));
      if ('hover' in cd) set('cards.hover', oneOf(CARD_HOVER, cd.hover, 'efecto'));
      if ('photos' in cd) set('cards.photos', oneOf(CARD_PHOTOS, cd.photos, 'fotos'));
      if ('sort' in cd) set('cards.sort', oneOf(HOME_SORT, cd.sort, 'orden'));
      if ('perPage' in cd) {
        const v = cd.perPage;
        if (v === null || v === '' || v === undefined) update['brand.cards.perPage'] = null;
        else if (PER_PAGE.includes(Number(v))) update['brand.cards.perPage'] = Number(v);
        else throw new Error('Número de villas por página no permitido');
      }
      if (cd.show && typeof cd.show === 'object') {
        for (const k of CARD_SHOW) {
          if (!(k in cd.show)) continue;
          const v = cd.show[k];
          if (v === null || v === undefined) update[`brand.cards.show.${k}`] = null;
          else if (typeof v === 'boolean') update[`brand.cards.show.${k}`] = v;
          else throw new Error('Valor no válido en la información visible');
        }
      }
    }
    // Secciones nuevas de la home (mostrar/ocultar y textos por idioma)
    const hm = input.home;
    if (hm && typeof hm === 'object') {
      const flag = (path, v) => {
        if (v === null || v === undefined) update[path] = null;
        else if (typeof v === 'boolean') update[path] = v;
        else throw new Error('Valor no válido en las secciones de la home');
      };
      const texts = (path, o, max) => { for (const l of LANGS) if (o && l in o) update[`${path}.${l}`] = clean(o[l], max); };
      for (const sec of ['why', 'dest', 'cta']) {
        const s = hm[sec];
        if (!s || typeof s !== 'object') continue;
        if ('enabled' in s) flag(`brand.home.${sec}.enabled`, s.enabled);
        if (s.title) texts(`brand.home.${sec}.title`, s.title, 120);
        if (sec === 'cta' && s.text) texts('brand.home.cta.text', s.text, 240);
      }
      if (Array.isArray(hm.why?.items)) {
        if (hm.why.items.length !== HOME_WHY_COUNT) throw new Error('Las ventajas deben ser 4');
        update['brand.home.why.items'] = hm.why.items.map((it) => ({
          title: Object.fromEntries(LANGS.map((l) => [l, clean(it?.title?.[l], 80)])),
          text: Object.fromEntries(LANGS.map((l) => [l, clean(it?.text?.[l], 220)])),
        }));
      }
    }
  } catch (e) {
    return bad(e.message);
  }
  return { update };
}

const perLangView = (o) => Object.fromEntries(LANGS.map((l) => [l, o?.[l] || '']));
const flagView = (v) => (typeof v === 'boolean' ? v : null);

export const brandView = (s) => ({
  home: {
    why: {
      enabled: flagView(s.brand?.home?.why?.enabled),
      title: perLangView(s.brand?.home?.why?.title),
      items: Array.from({ length: HOME_WHY_COUNT }, (_, i) => ({ title: perLangView(s.brand?.home?.why?.items?.[i]?.title), text: perLangView(s.brand?.home?.why?.items?.[i]?.text) })),
    },
    dest: { enabled: flagView(s.brand?.home?.dest?.enabled), title: perLangView(s.brand?.home?.dest?.title) },
    cta: { enabled: flagView(s.brand?.home?.cta?.enabled), title: perLangView(s.brand?.home?.cta?.title), text: perLangView(s.brand?.home?.cta?.text) },
  },
  name: s.brand?.name || '',
  slogan: Object.fromEntries(LANGS.map((l) => [l, s.brand?.slogan?.[l] || ''])),
  logoLight: s.brand?.logoLight || '',
  logoDark: s.brand?.logoDark || '',
  favicon: s.brand?.favicon || '',
  ogImage: s.brand?.ogImage || '',
  hero: {
    image: s.brand?.hero?.image || '',
    title: Object.fromEntries(LANGS.map((l) => [l, s.brand?.hero?.title?.[l] || ''])),
    overlay: s.brand?.hero?.overlay ?? null,
    height: s.brand?.hero?.height || '',
  },
  theme: {
    brand: s.brand?.theme?.brand || '',
    brandDark: s.brand?.theme?.brandDark || '',
    brandSoft: s.brand?.theme?.brandSoft || '',
    accent: s.brand?.theme?.accent || '',
    sand: s.brand?.theme?.sand || '',
    fontHeading: s.brand?.theme?.fontHeading || '',
    fontBody: s.brand?.theme?.fontBody || '',
    fontScript: s.brand?.theme?.fontScript || '',
    radius: s.brand?.theme?.radius || '',
    shadow: s.brand?.theme?.shadow || '',
    cardStyle: s.brand?.theme?.cardStyle || '',
    cardImage: s.brand?.theme?.cardImage || '',
    gridCols: s.brand?.theme?.gridCols ?? null,
  },
  cards: {
    model: s.brand?.cards?.model || '',
    hover: s.brand?.cards?.hover || '',
    photos: s.brand?.cards?.photos || '',
    sort: s.brand?.cards?.sort || '',
    perPage: s.brand?.cards?.perPage ?? null,
    show: Object.fromEntries(CARD_SHOW.map((k) => [k, typeof s.brand?.cards?.show?.[k] === 'boolean' ? s.brand.cards.show[k] : null])),
  },
});

// Cuerpo binario de la imagen (el parser JSON global solo procesa application/json)
export const rawImageBody = express.raw({ type: () => true, limit: '7mb' });

export const uploadErrorHandler = (err, req, res, next) => {
  if (err?.type === 'entity.too.large') return res.status(413).json({ message: 'La imagen es demasiado grande' });
  return next(err);
};

export const uploadBrandImage = async (req, res) => {
  try {
    const { kind } = req.params;
    if (!IMAGE_KINDS.includes(kind)) return res.status(404).json({ message: 'Tipo de imagen no válido' });
    const buf = req.body;
    if (!Buffer.isBuffer(buf) || !buf.length) return res.status(400).json({ message: 'No se recibió ninguna imagen' });
    if (buf.length > LIMITS[kind]) {
      return res.status(413).json({ message: `La imagen supera el máximo de ${Math.round(LIMITS[kind] / 1024 / 1024 * 10) / 10} MB` });
    }
    const url = await saveBrandImage(kind, buf);
    if (!url) {
      return res.status(415).json({
        message: kind === 'hero' || kind === 'ogImage'
          ? 'Formato no válido. Use JPG, PNG o WebP.'
          : 'Formato no válido. Use PNG, JPG, WebP, SVG (sin scripts), GIF o ICO (solo favicon).',
      });
    }
    return res.status(200).json({ url });
  } catch (error) {
    console.error('[brand] error al subir imagen:', error?.message);
    return res.status(500).json({ message: 'No se pudo guardar la imagen' });
  }
};
