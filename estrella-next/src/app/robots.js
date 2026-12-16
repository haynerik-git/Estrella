import { SITE_URL } from '@/lib/site';
import { locales } from '@/i18n/config';

const PRIVATE_PATHS = ['/admin-panel', '/profile-panel', '/reservar/'];

export default function robots() {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // Zonas privadas o sin valor para buscadores, en cada idioma
        disallow: ['/api/', ...locales.flatMap((l) => PRIVATE_PATHS.map((p) => `/${l}${p}`))],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
