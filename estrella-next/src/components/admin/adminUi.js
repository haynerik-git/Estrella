// Utilidades compartidas del panel de administracion (estado de reservas, fechas, iniciales).
import { useMemo } from 'react';
import { useLocale } from '@/i18n/client';
import { intlLocales } from '@/i18n/config';

const parse = (s) => (s ? new Date(`${String(s).slice(0, 10)}T00:00:00`) : null);
const today0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };

// Estado visible de una reserva a partir de sus banderas y fechas.
// `key` se traduce con t(`status.${key}`) en el namespace 'admin'.
export const bookingStatus = (r) => {
  if (r.canceled) return { key: 'canceled', tone: 'bad' };
  if (!r.accepted) return { key: 'pending', tone: 'warn' };
  const ci = parse(r.checkIn), co = parse(r.checkOut), t = today0();
  if (co && co < t) return { key: 'done', tone: 'mut' };
  if (ci && ci <= t) return { key: 'active', tone: 'ok' };
  return { key: 'upcoming', tone: 'info' };
};

export const nightsOf = (r) => {
  const ci = parse(r.checkIn), co = parse(r.checkOut);
  return ci && co ? Math.max(0, Math.round((co - ci) / 86400000)) : 0;
};

export const fmtDate = (s, loc = 'es-ES') => {
  const d = parse(s);
  return d ? d.toLocaleDateString(loc, { day: '2-digit', month: '2-digit', year: 'numeric' }) : '';
};
export const fmtShort = (s, loc = 'es-ES') => {
  const d = parse(s);
  return d ? d.toLocaleDateString(loc, { day: '2-digit', month: 'short' }).replace('.', '') : '';
};
export const fmtMoney = (n, loc = 'es-ES') => `${Number(n || 0).toLocaleString(loc)} €`;

/** Formateadores ligados al idioma activo: const { date, short, money, long } = useFmt(); */
export function useFmt() {
  const locale = useLocale();
  const loc = intlLocales[locale] || 'es-ES';
  return useMemo(() => ({
    loc,
    date: (s) => fmtDate(s, loc),
    short: (s) => fmtShort(s, loc),
    money: (n) => fmtMoney(n, loc),
    long: (s) => { const d = parse(s); return d ? d.toLocaleDateString(loc, { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }) : ''; },
    dateTime: (s) => (s ? new Date(s).toLocaleString(loc, { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''),
  }), [loc]);
}

/** Singular/plural con claves `base` (plural, usa {count}) y `base1` (singular). */
export const plural = (t, base, n) => (Number(n) === 1 ? t(`${base}1`) : t(base, { count: n }));

export const initials = (...parts) => parts.filter(Boolean).map((p) => String(p)[0]).join('').slice(0, 2) || '?';
export const guestName = (r, fallback = 'Cliente') => [r?.userId?.name, r?.userId?.surname].filter(Boolean).join(' ') || fallback;
export const HOUSE_COLORS = ['#11819c', '#37816f', '#0d6479', '#7a5bb0', '#c47b2a', '#3d6fb0', '#a64d79', '#4d7a3a'];
export const colorFor = (i) => HOUSE_COLORS[i % HOUSE_COLORS.length];
export { parse as parseDay };
