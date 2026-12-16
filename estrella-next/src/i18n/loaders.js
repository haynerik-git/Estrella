// GENERADO: mapa de cargadores de diccionarios (un archivo por idioma y namespace).
// Para añadir un namespace: crea messages/<ns>/{es,en,fr,de}.js y regístralo aquí.

export const NAMESPACES = ['common', 'home', 'property', 'auth', 'booking', 'about', 'contact', 'services', 'places', 'legal', 'meta', 'admin'];

const loaders = {
  common: {
    es: () => import('./messages/common/es.js'),
    en: () => import('./messages/common/en.js'),
    fr: () => import('./messages/common/fr.js'),
    de: () => import('./messages/common/de.js'),
  },
  home: {
    es: () => import('./messages/home/es.js'),
    en: () => import('./messages/home/en.js'),
    fr: () => import('./messages/home/fr.js'),
    de: () => import('./messages/home/de.js'),
  },
  property: {
    es: () => import('./messages/property/es.js'),
    en: () => import('./messages/property/en.js'),
    fr: () => import('./messages/property/fr.js'),
    de: () => import('./messages/property/de.js'),
  },
  auth: {
    es: () => import('./messages/auth/es.js'),
    en: () => import('./messages/auth/en.js'),
    fr: () => import('./messages/auth/fr.js'),
    de: () => import('./messages/auth/de.js'),
  },
  booking: {
    es: () => import('./messages/booking/es.js'),
    en: () => import('./messages/booking/en.js'),
    fr: () => import('./messages/booking/fr.js'),
    de: () => import('./messages/booking/de.js'),
  },
  about: {
    es: () => import('./messages/about/es.js'),
    en: () => import('./messages/about/en.js'),
    fr: () => import('./messages/about/fr.js'),
    de: () => import('./messages/about/de.js'),
  },
  contact: {
    es: () => import('./messages/contact/es.js'),
    en: () => import('./messages/contact/en.js'),
    fr: () => import('./messages/contact/fr.js'),
    de: () => import('./messages/contact/de.js'),
  },
  services: {
    es: () => import('./messages/services/es.js'),
    en: () => import('./messages/services/en.js'),
    fr: () => import('./messages/services/fr.js'),
    de: () => import('./messages/services/de.js'),
  },
  places: {
    es: () => import('./messages/places/es.js'),
    en: () => import('./messages/places/en.js'),
    fr: () => import('./messages/places/fr.js'),
    de: () => import('./messages/places/de.js'),
  },
  legal: {
    es: () => import('./messages/legal/es.js'),
    en: () => import('./messages/legal/en.js'),
    fr: () => import('./messages/legal/fr.js'),
    de: () => import('./messages/legal/de.js'),
  },
  admin: {
    es: () => import('./messages/admin/es.js'),
    en: () => import('./messages/admin/en.js'),
    fr: () => import('./messages/admin/fr.js'),
    de: () => import('./messages/admin/de.js'),
  },
  meta: {
    es: () => import('./messages/meta/es.js'),
    en: () => import('./messages/meta/en.js'),
    fr: () => import('./messages/meta/fr.js'),
    de: () => import('./messages/meta/de.js'),
  },
};

import { defaultLocale } from './config';
import { deepMerge } from './translate';

/** Namespaces que se envían al cliente en TODAS las páginas (layout). El resto se carga por página. */
export const CORE_NAMESPACES = ['common', 'home', 'property', 'auth', 'booking'];

/**
 * Carga los diccionarios de un idioma. Las claves que falten en ese idioma
 * caen al español (así nunca se muestra una clave cruda en producción).
 */
export async function loadMessages(locale, namespaces) {
  const entries = await Promise.all(
    namespaces.map(async (name) => {
      const load = loaders[name];
      if (!load) throw new Error(`[i18n] namespace desconocido: ${name}`);
      const fallback = (await load[defaultLocale]()).default;
      if (locale === defaultLocale) return [name, fallback];
      const localized = (await load[locale]()).default;
      return [name, deepMerge(fallback, localized)];
    })
  );
  return Object.fromEntries(entries);
}
