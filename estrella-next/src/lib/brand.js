// Marca blanca: valores por defecto, opciones permitidas y utilidades de color / CSS.
// IMPORTANTE: las listas de opciones deben coincidir con las del backend (src/libs/brandOptions.js).
// Los valores vacios del panel significan "usar el valor por defecto de la web".

export const LANGS = ['es', 'en', 'fr', 'de'];
export const DEFAULT_NAME = 'Estrella Service';

// Fuente => pila CSS y familia de Google Fonts (null = ya cargada por la web o fuente del sistema)
export const FONT_META = {
  // Titulos
  'Cormorant Garamond': { stack: '"Cormorant Garamond", Georgia, serif', gf: null },
  'Playfair Display': { stack: '"Playfair Display", Georgia, serif', gf: 'Playfair+Display:wght@400..700' },
  Lora: { stack: 'Lora, Georgia, serif', gf: 'Lora:wght@400..700' },
  Merriweather: { stack: 'Merriweather, Georgia, serif', gf: 'Merriweather:wght@400;700' },
  Montserrat: { stack: 'Montserrat, Arial, sans-serif', gf: 'Montserrat:wght@400..700' },
  Poppins: { stack: 'Poppins, Arial, sans-serif', gf: 'Poppins:wght@400;500;600;700' },
  Raleway: { stack: 'Raleway, Arial, sans-serif', gf: 'Raleway:wght@400..700' },
  'DM Serif Display': { stack: '"DM Serif Display", Georgia, serif', gf: 'DM+Serif+Display' },
  'Libre Baskerville': { stack: '"Libre Baskerville", Georgia, serif', gf: 'Libre+Baskerville:wght@400;700' },
  Cinzel: { stack: 'Cinzel, Georgia, serif', gf: 'Cinzel:wght@400..700' },
  // Texto
  Calibri: { stack: 'Calibri, Carlito, cursive', gf: null },
  Inter: { stack: 'Inter, Arial, sans-serif', gf: 'Inter:wght@400..700' },
  'Open Sans': { stack: '"Open Sans", Arial, sans-serif', gf: 'Open+Sans:wght@400..700' },
  Lato: { stack: 'Lato, Arial, sans-serif', gf: 'Lato:wght@400;700' },
  Roboto: { stack: 'Roboto, Arial, sans-serif', gf: 'Roboto:wght@400;500;700' },
  Nunito: { stack: 'Nunito, Arial, sans-serif', gf: 'Nunito:wght@400..700' },
  'Source Sans 3': { stack: '"Source Sans 3", Arial, sans-serif', gf: 'Source+Sans+3:wght@400..700' },
  // Caligrafica (titulo de la portada)
  'Apple Chancery': { stack: '"Apple Chancery", Italianno, cursive', gf: null },
  Italianno: { stack: 'Italianno, cursive', gf: null },
  'Great Vibes': { stack: '"Great Vibes", cursive', gf: 'Great+Vibes' },
  'Dancing Script': { stack: '"Dancing Script", cursive', gf: 'Dancing+Script:wght@400..700' },
  Tangerine: { stack: 'Tangerine, cursive', gf: null },
  Pacifico: { stack: 'Pacifico, cursive', gf: 'Pacifico' },
};

export const FONTS_HEADING = ['Cormorant Garamond', 'Playfair Display', 'Lora', 'Merriweather', 'Montserrat', 'Poppins', 'Raleway', 'DM Serif Display', 'Libre Baskerville', 'Cinzel'];
export const FONTS_BODY = ['Calibri', 'Inter', 'Open Sans', 'Lato', 'Roboto', 'Nunito', 'Source Sans 3', 'Poppins', 'Montserrat'];
export const FONTS_SCRIPT = ['Apple Chancery', 'Italianno', 'Great Vibes', 'Dancing Script', 'Tangerine', 'Pacifico'];
export const RADIUS = ['sharp', 'soft', 'round'];
export const SHADOW = ['none', 'soft', 'strong'];
export const CARD_STYLE = ['shadow', 'outline', 'flat'];
export const CARD_IMAGE = ['landscape', 'square', 'wide', 'portrait'];
export const CARD_MODEL = ['classic', 'overlay', 'row', 'minimal'];
export const CARD_HOVER = ['lift', 'zoom', 'none'];
export const CARD_PHOTOS = ['single', 'carousel'];
export const HOME_SORT = ['created', 'newest', 'manual', 'priceAsc', 'name'];
export const PER_PAGE = [8, 12, 24];
export const CARD_SHOW = ['description', 'icons', 'price', 'badges', 'button'];
export const HERO_HEIGHT = ['compact', 'standard', 'tall'];
export const GRID_COLS = [2, 3, 4];

const RADIUS_SCALE = { sharp: 0, soft: 1, round: 1.5 };
const SHADOW_K = { none: 0, soft: 1, strong: 2 };

export const DEFAULT_THEME = {
  brand: '#11819c',
  brandDark: '#0c6177',
  brandSoft: '#e7f3f6',
  accent: '#e9a45c', // color calido de acento (trazos, etiquetas)
  sand: '#f7f1e8', // fondo calido de secciones
  fontHeading: 'Cormorant Garamond',
  fontBody: 'Calibri',
  fontScript: 'Apple Chancery',
  radius: 'soft',
  shadow: 'soft',
  cardStyle: 'shadow',
  cardImage: 'landscape',
  gridCols: null,
};

// Miniaturas por defecto: igual que la web actual (precio e insignias desactivados)
export const DEFAULT_CARDS = { model: 'classic', hover: 'lift', photos: 'single', sort: 'created', perPage: null, show: { description: true, icons: true, price: false, badges: false, button: true } };

// Secciones nuevas de la home: se pueden ocultar y cambiar sus textos (vacio = texto por defecto de la web)
export const HOME_WHY_COUNT = 4;
export const HOME_SECTIONS = ['why', 'dest', 'cta'];

export const DEFAULT_BRAND = {
  name: DEFAULT_NAME,
  slogan: { es: '', en: '', fr: '', de: '' },
  logoLight: '/assets/estrellaLogoWhite.png',
  logoDark: '/assets/estrellaLogo.png',
  favicon: '',
  ogImage: '/og-default.jpg',
  hero: { image: '/assets/hero-penon.jpg', title: { es: '', en: '', fr: '', de: '' }, overlay: null, height: 'standard' },
  theme: DEFAULT_THEME,
  cards: DEFAULT_CARDS,
  home: {
    why: { enabled: true, title: { es: '', en: '', fr: '', de: '' }, items: Array.from({ length: HOME_WHY_COUNT }, () => ({ title: { es: '', en: '', fr: '', de: '' }, text: { es: '', en: '', fr: '', de: '' } })) },
    dest: { enabled: true, title: { es: '', en: '', fr: '', de: '' } },
    cta: { enabled: true, title: { es: '', en: '', fr: '', de: '' }, text: { es: '', en: '', fr: '', de: '' } },
  },
};

const HEX = /^#[0-9a-f]{6}$/i;
const pick = (v, fallback) => (v === undefined || v === null || v === '' ? fallback : v);
const oneOf = (list, v, fallback) => (list.includes(v) ? v : fallback);

// Combina lo guardado en el panel con los valores por defecto. Siempre devuelve un objeto completo y VALIDO
// (los valores que no pasan la validacion se ignoran, asi nada raro llega al CSS).
export function mergeBrand(raw) {
  const r = raw && typeof raw === 'object' ? raw : {};
  const th = r.theme || {};
  const D = DEFAULT_BRAND;
  const hex = (v, d) => (typeof v === 'string' && HEX.test(v) ? v.toLowerCase() : d);
  const slog = (o) => Object.fromEntries(LANGS.map((l) => [l, typeof o?.[l] === 'string' ? o[l] : '']));
  const name = typeof r.name === 'string' && r.name.trim() ? r.name.trim() : D.name;
  const overlay = Number.isFinite(Number(r.hero?.overlay)) && r.hero?.overlay !== null && r.hero?.overlay !== '' ? Math.min(80, Math.max(0, Number(r.hero.overlay))) : null;
  const grid = GRID_COLS.includes(Number(th.gridCols)) ? Number(th.gridCols) : null;
  const url = (v, d) => (typeof v === 'string' && v ? v : d);
  return {
    name,
    isCustomName: name !== DEFAULT_NAME,
    slogan: slog(r.slogan),
    logoLight: url(r.logoLight, D.logoLight),
    logoDark: url(r.logoDark, D.logoDark),
    favicon: url(r.favicon, D.favicon),
    ogImage: url(r.ogImage, D.ogImage),
    hero: {
      image: url(r.hero?.image, D.hero.image),
      title: slog(r.hero?.title),
      overlay,
      height: oneOf(HERO_HEIGHT, r.hero?.height, D.hero.height),
    },
    theme: {
      brand: hex(th.brand, DEFAULT_THEME.brand),
      brandDark: hex(th.brandDark, ''),
      brandSoft: hex(th.brandSoft, ''),
      accent: hex(th.accent, ''),
      sand: hex(th.sand, ''),
      fontHeading: oneOf(FONTS_HEADING, th.fontHeading, DEFAULT_THEME.fontHeading),
      fontBody: oneOf(FONTS_BODY, th.fontBody, DEFAULT_THEME.fontBody),
      fontScript: oneOf(FONTS_SCRIPT, th.fontScript, DEFAULT_THEME.fontScript),
      radius: oneOf(RADIUS, th.radius, DEFAULT_THEME.radius),
      shadow: oneOf(SHADOW, th.shadow, DEFAULT_THEME.shadow),
      cardStyle: oneOf(CARD_STYLE, th.cardStyle, DEFAULT_THEME.cardStyle),
      cardImage: oneOf(CARD_IMAGE, th.cardImage, DEFAULT_THEME.cardImage),
      gridCols: grid,
      // Idempotente: una marca ya fusionada trae cardImageSet; sin el, cuenta si se eligio un formato valido
      cardImageSet: (th.cardImageSet === undefined || th.cardImageSet === true) && CARD_IMAGE.includes(th.cardImage),
    },
    cards: {
      model: oneOf(CARD_MODEL, r.cards?.model, DEFAULT_CARDS.model),
      hover: oneOf(CARD_HOVER, r.cards?.hover, DEFAULT_CARDS.hover),
      photos: oneOf(CARD_PHOTOS, r.cards?.photos, DEFAULT_CARDS.photos),
      sort: oneOf(HOME_SORT, r.cards?.sort, DEFAULT_CARDS.sort),
      perPage: PER_PAGE.includes(Number(r.cards?.perPage)) ? Number(r.cards.perPage) : null,
      show: Object.fromEntries(CARD_SHOW.map((k) => [k, typeof r.cards?.show?.[k] === 'boolean' ? r.cards.show[k] : DEFAULT_CARDS.show[k]])),
    },
    home: {
      why: {
        enabled: typeof r.home?.why?.enabled === 'boolean' ? r.home.why.enabled : true,
        title: slog(r.home?.why?.title),
        items: Array.from({ length: HOME_WHY_COUNT }, (_, i) => ({ title: slog(r.home?.why?.items?.[i]?.title), text: slog(r.home?.why?.items?.[i]?.text) })),
      },
      dest: { enabled: typeof r.home?.dest?.enabled === 'boolean' ? r.home.dest.enabled : true, title: slog(r.home?.dest?.title) },
      cta: {
        enabled: typeof r.home?.cta?.enabled === 'boolean' ? r.home.cta.enabled : true,
        title: slog(r.home?.cta?.title),
        text: slog(r.home?.cta?.text),
      },
    },
  };
}

// ---------- Color ----------
export const hexToRgb = (hex) => {
  const h = HEX.test(hex) ? hex.slice(1) : '000000';
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
};
const toHex = (rgb) => '#' + rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
// mezcla `a` con `b` (t = 0 -> a, t = 1 -> b)
export const mixHex = (a, b, t) => {
  const A = hexToRgb(a), B = hexToRgb(b);
  return toHex(A.map((v, i) => v + (B[i] - v) * t));
};
export const deriveDark = (brand) => mixHex(brand, '#000000', 0.25);
export const deriveSoft = (brand) => mixHex(brand, '#ffffff', 0.9);
const lum = (hex) => {
  const [r, g, b] = hexToRgb(hex).map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
// Ratio de contraste WCAG entre dos colores (4.5 o mas = texto legible)
export const contrastRatio = (a, b = '#ffffff') => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

// Colores completos de la paleta (si no se eligieron oscuro / suave, se derivan del principal)
export const resolvePalette = (theme) => {
  const brand = HEX.test(theme.brand) ? theme.brand.toLowerCase() : DEFAULT_THEME.brand;
  const isDefault = brand === DEFAULT_THEME.brand;
  const accent = HEX.test(theme.accent) ? theme.accent.toLowerCase() : DEFAULT_THEME.accent;
  return {
    brand,
    brandDark: theme.brandDark || (isDefault ? DEFAULT_THEME.brandDark : deriveDark(brand)),
    brandSoft: theme.brandSoft || (isDefault ? DEFAULT_THEME.brandSoft : deriveSoft(brand)),
    accent,
    sand: theme.sand || (accent === DEFAULT_THEME.accent ? DEFAULT_THEME.sand : mixHex(accent, '#ffffff', 0.86)),
  };
};

// ---------- CSS ----------
// Variables CSS de la marca. Solo se emiten valores validados (hex / listas permitidas): nada que pueda inyectar CSS.
// Devuelve '' si todo es por defecto.
export function brandCss(theme) {
  const t = theme || DEFAULT_THEME;
  const out = [];
  const p = resolvePalette(t);
  if (p.brand !== DEFAULT_THEME.brand || p.brandDark !== DEFAULT_THEME.brandDark || p.brandSoft !== DEFAULT_THEME.brandSoft) {
    out.push(`--brand:${p.brand}`, `--brand-dark:${p.brandDark}`, `--brand-soft:${p.brandSoft}`);
  }
  if (p.accent !== DEFAULT_THEME.accent || p.sand !== DEFAULT_THEME.sand) out.push(`--brand-accent:${p.accent}`, `--sand:${p.sand}`);
  if (t.fontHeading !== DEFAULT_THEME.fontHeading && FONT_META[t.fontHeading]) out.push(`--font-heading:${FONT_META[t.fontHeading].stack}`);
  if (t.fontBody !== DEFAULT_THEME.fontBody && FONT_META[t.fontBody]) out.push(`--font-body:${FONT_META[t.fontBody].stack}`);
  if (t.fontScript !== DEFAULT_THEME.fontScript && FONT_META[t.fontScript]) out.push(`--font-script:${FONT_META[t.fontScript].stack}`);
  if (t.radius !== DEFAULT_THEME.radius && t.radius in RADIUS_SCALE) out.push(`--r-scale:${RADIUS_SCALE[t.radius]}`);
  if (t.shadow !== DEFAULT_THEME.shadow && t.shadow in SHADOW_K) out.push(`--shadow-k:${SHADOW_K[t.shadow]}`);
  return out.length ? `:root{${out.join(';')}}` : '';
}

// Los mismos valores como objeto de estilo (para la vista previa del panel)
export function brandStyleVars(theme) {
  const t = theme || DEFAULT_THEME;
  const p = resolvePalette(t);
  return {
    '--brand': p.brand,
    '--brand-dark': p.brandDark,
    '--brand-soft': p.brandSoft,
    '--brand-accent': p.accent,
    '--sand': p.sand,
    '--font-heading': (FONT_META[t.fontHeading] || FONT_META[DEFAULT_THEME.fontHeading]).stack,
    '--font-body': (FONT_META[t.fontBody] || FONT_META[DEFAULT_THEME.fontBody]).stack,
    '--font-script': (FONT_META[t.fontScript] || FONT_META[DEFAULT_THEME.fontScript]).stack,
    '--r-scale': RADIUS_SCALE[t.radius] ?? 1,
    '--shadow-k': SHADOW_K[t.shadow] ?? 1,
  };
}

// Enlace de Google Fonts solo para las fuentes elegidas que la web aun no carga ('' si no hace falta)
export function googleFontsHref(theme) {
  const t = theme || DEFAULT_THEME;
  const fams = [...new Set([t.fontHeading, t.fontBody, t.fontScript].map((f) => FONT_META[f]?.gf).filter(Boolean))];
  return fams.length ? `https://fonts.googleapis.com/css2?${fams.map((f) => `family=${f}`).join('&')}&display=swap` : '';
}

// Paletas de ejemplo para el panel
export const PALETTES = [
  { id: 'azul', brand: '#11819c' },
  { id: 'marino', brand: '#1e3a8a' },
  { id: 'verde', brand: '#2f7d5b' },
  { id: 'terracota', brand: '#b4532a' },
  { id: 'burdeos', brand: '#8b1e3f' },
  { id: 'pizarra', brand: '#334155' },
  { id: 'dorado', brand: '#a37b1f' },
  { id: 'violeta', brand: '#6d3fa0' },
];

// ---------- Nombre de la marca en los textos ----------
// Reemplaza "Estrella Service" (con o sin "Costa Blanca") por el nombre elegido. Solo se aplica a los diccionarios genericos.
export const BRANDED_NAMESPACES = ['common', 'home', 'meta', 'contact', 'property', 'booking', 'auth', 'services'];
const NAME_RE = /Estrella Service( Costa Blanca)?/gi;
export function applyBrandName(value, name) {
  if (!name || name === DEFAULT_NAME) return value;
  if (typeof value === 'string') return value.replace(NAME_RE, (m) => (m === m.toUpperCase() ? name.toUpperCase() : name));
  if (Array.isArray(value)) return value.map((v) => applyBrandName(v, name));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, applyBrandName(v, name)]));
  return value;
}

// Tamano de la portada
export const HERO_CLASS = {
  compact: 'h-[420px] md:h-[440px]',
  standard: 'h-[560px] md:h-[600px]',
  tall: 'h-[640px] md:h-[720px]',
};
// Estilo de la tarjeta de villa (clases completas para que Tailwind las detecte)
export const CARD_STYLE_CLASS = {
  shadow: 'border-gray-100 shadow-md',
  outline: 'border-gray-300 shadow-none',
  flat: 'border-transparent shadow-none bg-brand-soft/60',
};
// Efecto al pasar el raton sobre la tarjeta (segun el estilo); solo con hover = 'lift'
export const CARD_STYLE_HOVER = {
  shadow: 'hover:shadow-xl',
  outline: 'hover:border-brand',
  flat: 'hover:bg-brand-soft',
};
export const CARD_IMAGE_CLASS = { landscape: 'aspect-[4/3]', square: 'aspect-square', wide: 'aspect-[16/9]', portrait: 'aspect-[4/5]' };
// Degradado sobre la imagen de portada (65 = el original)
export const heroOverlay = (n) => {
  const v = n === null || n === undefined ? 65 : n;
  return `linear-gradient(to top, rgba(0,0,0,${(v / 100).toFixed(2)}), rgba(0,0,0,${((v * 0.385) / 100).toFixed(2)}), rgba(0,0,0,${((v * 0.154) / 100).toFixed(2)}))`;
};
