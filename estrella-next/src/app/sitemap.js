import { fetchHouses } from '@/lib/api-server';
import { SITE_URL } from '@/lib/site';
import { defaultLocale, locales } from '@/i18n/config';

export const revalidate = 3600;

const STATIC_ROUTES = [
  { path: '', priority: 1, changeFrequency: 'weekly' },
  { path: '/all-properties', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/about', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/contact', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/visit-calpe', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/visit-altea', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/visit-benissa', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/visit-moraira', priority: 0.5, changeFrequency: 'monthly' },
];

// Una entrada por idioma y por página; cada una declara sus equivalentes (hreflang).
function entriesFor(path, extra) {
  const languages = {
    ...Object.fromEntries(locales.map((l) => [l, `${SITE_URL}/${l}${path}`])),
    'x-default': `${SITE_URL}/${defaultLocale}${path}`,
  };
  return locales.map((locale) => ({
    url: `${SITE_URL}/${locale}${path}`,
    alternates: { languages },
    ...extra,
  }));
}

export default async function sitemap() {
  const houses = (await fetchHouses()) ?? [];

  return [
    ...STATIC_ROUTES.flatMap(({ path, priority, changeFrequency }) =>
      entriesFor(path, { changeFrequency, priority })
    ),
    ...houses.flatMap((house) => {
      const updated = house.updatedAt ? new Date(house.updatedAt) : null;
      return entriesFor(`/property/${house._id}`, {
        ...(updated && !Number.isNaN(updated.getTime()) && { lastModified: updated }),
        changeFrequency: 'weekly',
        priority: 0.8,
      });
    }),
  ];
}
