// Acceso al backend Express desde el SERVIDOR de Next.js (layout, páginas, sitemap).
// En el navegador, las peticiones van a "/api/..." y next.config.mjs las reenvía al backend.

import { mergeContact } from '@/lib/contact';
import { mergeBrand } from '@/lib/brand';

const BACKEND_URL = (process.env.BACKEND_URL || 'http://localhost:4000').replace(
  /\/$/,
  ''
);

// Imagen para compartir (og:image): la primera de las fotos que realmente se pueda descargar.
// Las redes sociales ignoran la tarjeta si la imagen da 401/404 (p. ej. fotos antiguas de Cloudinary
// bloqueadas), asi que se comprueba en el servidor y, si ninguna responde, devuelve null.
export async function pickShareImage(images, max = 3) {
  const list = (Array.isArray(images) ? images : []).filter((u) => typeof u === 'string' && u).slice(0, max);
  for (const u of list) {
    const target = /^https?:\/\//i.test(u) ? u : `${BACKEND_URL}${u.startsWith('/') ? '' : '/'}${u}`;
    try {
      const res = await fetch(target, {
        method: 'HEAD',
        signal: AbortSignal.timeout(4000),
        next: { revalidate: 3600 },
      });
      const type = res.headers.get('content-type') || '';
      if (res.ok && (!type || type.startsWith('image/'))) return u;
    } catch {
      /* siguiente foto */
    }
  }
  return null;
}

// Campos PÚBLICOS de una propiedad (los que muestra la web a cualquier visitante).
// IMPORTANTE: es una lista blanca a propósito. El endpoint del backend devuelve
// también `owner` (usuario: email, teléfono, hash de contraseña) y `reservasId`
// (reservas de huéspedes). Esos datos NO deben llegar nunca al HTML que genera
// el servidor, porque quedarían visibles en el código fuente de cada página.
const PUBLIC_HOUSE_FIELDS = [
  '_id',
  'title',
  'shortDescription',
  'description',
  'images',
  'habitaciones',
  'huespedes',
  'toilet',
  'mts2',
  'plancha',
  'lavadora',
  'acc',
  'mascotas',
  'picina',
  'jardin',
  'terraza',
  'wifi',
  'bbq',
  'cocina',
  'frigorifico',
  'lavavajillas',
  'microondas',
  'horno',
  'cafetera',
  'tostadora',
  'hervidor',
  'tvSatelite',
  'parking',
  'chimenea',
  'calefaccion',
  'garage',
  'cinema',
  'latitude',
  'longitude',
  'priceMonth',
  'disPlaya',
  'disCentro',
  'disSuper',
  'busyDays',
  'priceLow',
  'priceMedium',
  'priceHigh',
  'updatedAt',
  'createdAt',
  'order',
  // Traducciones de título/descripciones (en, fr, de): texto público
  'translations',
];

function toPublicHouse(house) {
  const publicHouse = {};
  for (const field of PUBLIC_HOUSE_FIELDS) {
    if (house[field] !== undefined) publicHouse[field] = house[field];
  }
  return publicHouse;
}

/**
 * Devuelve la lista de propiedades (solo campos públicos), o `null` si el
 * backend no responde. (null != []: permite distinguir "backend caído" de
 * "no hay propiedades"). La respuesta se cachea 60 s para no consultar la base
 * de datos en cada visita.
 */
export async function fetchHouses() {
  try {
    const res = await fetch(`${BACKEND_URL}/api/houses/all-houses`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    const data = await res.json();
    return Array.isArray(data) ? data.map(toPublicHouse) : null;
  } catch (error) {
    console.error('[fetchHouses] backend no disponible:', error?.message);
    return null;
  }
}

/**
 * Datos de contacto guardados en el panel (cache 60 s). Si el backend no responde o no hay nada
 * guardado, devuelve los valores por defecto.
 */
export async function fetchContact() {
  try {
    const res = await fetch(`${BACKEND_URL}/api/settings/contact`, { next: { revalidate: 60 } });
    if (!res.ok) return mergeContact(null);
    return mergeContact(await res.json());
  } catch (error) {
    console.error('[fetchContact] backend no disponible:', error?.message);
    return mergeContact(null);
  }
}

/**
 * Marca (nombre, logos, colores, fuentes, portada...) configurada desde el panel.
 * Si el backend no responde o no hay nada guardado, devuelve la marca por defecto.
 */
export async function fetchBrand() {
  try {
    const res = await fetch(`${BACKEND_URL}/api/settings/brand`, { next: { revalidate: 60 } });
    if (!res.ok) return mergeBrand(null);
    return mergeBrand(await res.json());
  } catch (error) {
    console.error('[fetchBrand] backend no disponible:', error?.message);
    return mergeBrand(null);
  }
}
