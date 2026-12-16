import { NextResponse } from 'next/server';
import {
  LOCALE_COOKIE,
  defaultLocale,
  hasLocale,
  negotiateLocale,
  splitLocale,
} from '@/i18n/config';

/**
 * Next.js 16 (antes "middleware"): si la URL no lleva idioma, redirige a /{idioma}/...
 *   1) cookie NEXT_LOCALE (elección previa del usuario)
 *   2) cabecera Accept-Language del navegador
 *   3) español por defecto (también para los robots, que no envían idioma)
 */
export function proxy(request) {
  const { pathname, search } = request.nextUrl;
  if (splitLocale(pathname).locale) return NextResponse.next();

  const cookie = request.cookies.get(LOCALE_COOKIE)?.value;
  const locale = hasLocale(cookie)
    ? cookie
    : negotiateLocale(request.headers.get('accept-language') ?? '') || defaultLocale;

  const url = request.nextUrl.clone();
  url.pathname = pathname === '/' ? `/${locale}` : `/${locale}${pathname}`;
  url.search = search;

  const response = NextResponse.redirect(url, 307);
  response.headers.set('Vary', 'Accept-Language, Cookie');
  return response;
}

export const config = {
  // Se excluyen: API, internos de Next y cualquier archivo con extensión
  // (sitemap.xml, robots.txt, imágenes, fuentes...).
  matcher: ['/((?!api|_next|.*\\..*).*)'],
};
