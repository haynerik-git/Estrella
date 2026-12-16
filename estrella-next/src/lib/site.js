// URL pública del sitio, sin barra final. Se usa para canonical, sitemap y Open Graph.
// Defínela en NEXT_PUBLIC_SITE_URL (ver .env.example).
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://www.estrellaservice.com'
).replace(/\/$/, '');

// URL absoluta: las redes sociales (WhatsApp, Facebook, X...) no resuelven rutas relativas.
export const absUrl = (u) => (/^https?:\/\//i.test(u) ? u : `${SITE_URL}${String(u).startsWith('/') ? '' : '/'}${u}`);

export const SITE_NAME = 'Estrella Service Costa Blanca';

export const SITE_DESCRIPTION =
  'Estrella Service - Holiday Villas & Apartments en la Costa Blanca. Alquiler turístico de villas y apartamentos y servicios de mantenimiento para propietarios.';
