// Traductor puro (sin React). Usado por useT() en cliente y getTranslator() en servidor.
import { applyBrandName, BRANDED_NAMESPACES } from '@/lib/brand';

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** Mezcla profunda: los valores de `override` ganan; los arrays se sustituyen enteros. */
export function deepMerge(base, override) {
  if (!isPlainObject(base) || !isPlainObject(override)) return override ?? base;
  const out = { ...base };
  for (const key of Object.keys(override)) {
    out[key] = key in base ? deepMerge(base[key], override[key]) : override[key];
  }
  return out;
}

function interpolate(text, vars) {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (match, name) =>
    vars[name] !== undefined && vars[name] !== null ? String(vars[name]) : match
  );
}

/**
 * createTranslator(messages, 'namespace')
 *   t('footer.rights')              -> texto
 *   t('hello', { name: 'Ana' })     -> sustituye {name}
 *   t.raw('legal.sections')         -> devuelve arrays/objetos tal cual (listas, párrafos)
 *   t.has('key')                    -> boolean
 */
export function createTranslator(messages, namespace, brandName) {
  // Marca blanca: en los textos genericos, "Estrella Service" se sustituye por el nombre configurado en el panel
  const rebrand = brandName && BRANDED_NAMESPACES.includes(namespace) ? (v) => applyBrandName(v, brandName) : (v) => v;
  const root = messages?.[namespace];
  const get = (key) =>
    String(key)
      .split('.')
      .reduce((node, part) => (node == null ? undefined : node[part]), root);

  const missing = (key) => {
    if (process.env.NODE_ENV !== 'production') {
      console.warn(`[i18n] falta la clave "${namespace}.${key}"`);
    }
    return key;
  };

  const t = (key, vars) => {
    const value = get(key);
    if (typeof value !== 'string') return missing(key);
    return interpolate(rebrand(value), vars);
  };
  t.raw = (key) => {
    const value = get(key);
    return value === undefined ? (missing(key), undefined) : rebrand(value);
  };
  t.has = (key) => get(key) !== undefined;
  return t;
}
