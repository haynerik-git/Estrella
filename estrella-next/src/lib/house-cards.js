// Utilidades de las miniaturas de villa: precio "desde", insignias y orden de la lista.
import { localizeHouse } from '@/i18n/house';

// Precio mas bajo entre las temporadas con precio (> 0). null si todas estan a 0 (la web las oculta).
export function priceFrom(house) {
  const prices = [house?.priceLow, house?.priceMedium, house?.priceHigh].map(Number).filter((n) => Number.isFinite(n) && n > 0);
  return prices.length ? Math.min(...prices) : null;
}

// Hasta `max` insignias destacadas, segun los equipamientos. t = traductor del namespace 'home'.
export function houseBadges(house, t, max = 2) {
  const out = [];
  if (house?.picina) out.push(t('card.badge.pool'));
  const beach = String(house?.disPlaya ?? '').trim();
  if (beach && beach.length <= 14) out.push(`${t('card.badge.beach')}: ${beach}`);
  if (house?.jardin) out.push(t('card.badge.garden'));
  if (house?.terraza) out.push(t('card.badge.terrace'));
  return out.slice(0, max);
}

// Marca de creacion: createdAt, o la fecha embebida en el _id de MongoDB
const createdMs = (h) => {
  const t = Date.parse(h?.createdAt);
  if (Number.isFinite(t)) return t;
  const hex = String(h?._id ?? '').slice(0, 8);
  return /^[0-9a-f]{8}$/i.test(hex) ? parseInt(hex, 16) * 1000 : 0;
};

/**
 * Ordena la lista de villas segun el ajuste de la marca. 'created' = orden de la base de datos (como hasta ahora).
 * 'manual' usa house.order (las que no tienen posicion van al final, por fecha de alta).
 */
export function sortHouses(houses, sort, locale = 'es') {
  const list = Array.isArray(houses) ? houses : [];
  if (!sort || sort === 'created') return list;
  const copy = [...list];
  if (sort === 'newest') return copy.sort((a, b) => createdMs(b) - createdMs(a));
  if (sort === 'manual') {
    const pos = (h) => (Number.isFinite(Number(h?.order)) && h.order !== null ? Number(h.order) : Infinity);
    return copy.sort((a, b) => (pos(a) === pos(b) ? createdMs(a) - createdMs(b) : pos(a) - pos(b)));
  }
  if (sort === 'priceAsc') {
    return copy.sort((a, b) => (priceFrom(a) ?? Infinity) - (priceFrom(b) ?? Infinity) || createdMs(a) - createdMs(b));
  }
  if (sort === 'name') {
    const title = (h) => String(localizeHouse(h, locale)?.title ?? '');
    return copy.sort((a, b) => title(a).localeCompare(title(b), locale, { sensitivity: 'base' }));
  }
  return list;
}
