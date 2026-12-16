import { defaultLocale } from './config';

// Campos de texto de una propiedad que pueden traducirse.
export const TRANSLATABLE_HOUSE_FIELDS = ['title', 'shortDescription', 'description'];

/**
 * Devuelve la propiedad con título y descripciones en el idioma pedido.
 * El texto base (español) vive en title/shortDescription/description; las demás
 * lenguas en house.translations[locale]. Si una traducción falta o está vacía,
 * se usa el español: nunca se muestra un campo en blanco.
 */
export function localizeHouse(house, locale) {
  if (!house || locale === defaultLocale) return house;
  const translation = house.translations?.[locale];
  if (!translation) return house;

  const localized = { ...house };
  for (const field of TRANSLATABLE_HOUSE_FIELDS) {
    const value = translation[field];
    if (typeof value === 'string' && value.trim()) localized[field] = value;
  }
  return localized;
}
