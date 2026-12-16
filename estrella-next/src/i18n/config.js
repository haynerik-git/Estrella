// Configuración central de idiomas. Sin dependencias de React/Next: se usa en servidor, cliente y proxy.

export const locales = ['es', 'en', 'fr', 'de'];
export const defaultLocale = 'es';

export const localeNames = {
  es: 'Español',
  en: 'English',
  fr: 'Français',
  de: 'Deutsch',
};

// Código BCP-47 para Intl (fechas, números) y Open Graph
export const intlLocales = { es: 'es-ES', en: 'en-GB', fr: 'fr-FR', de: 'de-DE' };
export const ogLocales = { es: 'es_ES', en: 'en_GB', fr: 'fr_FR', de: 'de_DE' };

export const LOCALE_COOKIE = 'NEXT_LOCALE';

export const hasLocale = (value) => locales.includes(value);

/** '/fr/about' -> { locale: 'fr', path: '/about' } ; '/about' -> { locale: null, path: '/about' } */
export function splitLocale(pathname = '/') {
  const [, first = '', ...rest] = pathname.split('/');
  if (hasLocale(first)) {
    return { locale: first, path: '/' + rest.join('/') };
  }
  return { locale: null, path: pathname || '/' };
}

/** Quita el prefijo de idioma: '/fr/about' -> '/about', '/fr' -> '/' */
export const stripLocale = (pathname) => splitLocale(pathname).path.replace(/^$/, '/');

/**
 * Añade el prefijo de idioma a una ruta interna ('/about' -> '/fr/about').
 * Deja intactos enlaces externos, mailto:, anclas, y rutas que ya llevan idioma.
 */
export function localizePath(locale, to) {
  if (typeof to !== 'string' || !to.startsWith('/') || to.startsWith('//')) return to;
  if (splitLocale(to).locale) return to;
  const [pathAndQuery, hash = ''] = to.split('#');
  const [path, query = ''] = pathAndQuery.split('?');
  const localized = path === '/' ? `/${locale}` : `/${locale}${path}`;
  return localized + (query ? `?${query}` : '') + (hash ? `#${hash}` : '');
}

/** Metadatos de idioma para una página: canonical + hreflang (incluye x-default). */
export function buildAlternates(locale, path = '') {
  const clean = path === '/' ? '' : path;
  return {
    canonical: `/${locale}${clean}`,
    languages: {
      ...Object.fromEntries(locales.map((l) => [l, `/${l}${clean}`])),
      'x-default': `/${defaultLocale}${clean}`,
    },
  };
}

/** Elige idioma a partir de la cabecera Accept-Language (con pesos q). */
export function negotiateLocale(acceptLanguage = '') {
  const wanted = acceptLanguage
    .split(',')
    .map((part) => {
      const [tag, ...params] = part.trim().split(';');
      const q = params.find((p) => p.trim().startsWith('q='));
      return { tag: tag.trim().toLowerCase(), q: q ? parseFloat(q.split('=')[1]) : 1 };
    })
    .filter((x) => x.tag && !Number.isNaN(x.q))
    .sort((a, b) => b.q - a.q);

  for (const { tag } of wanted) {
    const base = tag.split('-')[0];
    if (hasLocale(base)) return base;
  }
  return defaultLocale;
}
