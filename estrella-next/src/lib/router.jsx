'use client';

/**
 * Capa de compatibilidad entre react-router-dom (usado por el código original)
 * y el router de Next.js (App Router), con soporte de idiomas.
 *
 * Los componentes siguen escribiendo rutas SIN idioma: <Link to='/about'>,
 * navigate('/property/1'), location.pathname === '/all-properties'.
 * Esta capa añade el prefijo del idioma activo ('/fr/about') al navegar y lo
 * quita al leer la ruta actual, así el código de los componentes no cambia.
 */

import { useMemo } from 'react';
import NextLink from 'next/link';
import {
  useParams as useNextParams,
  usePathname,
  useRouter,
} from 'next/navigation';
import { localizePath, stripLocale } from '@/i18n/config';
import { useLocale } from '@/i18n/client';

export function Link({ to, href, ...props }) {
  const locale = useLocale();
  return (
    <NextLink
      href={localizePath(locale, to ?? href ?? '#')}
      {...props}
    />
  );
}

/**
 * Igual que el NavLink de react-router: activo si la ruta coincide exactamente
 * o es una subruta, salvo con `end` (solo coincidencia exacta). Admite
 * className y children como función({ isActive }).
 */
export function NavLink({ to, end = false, className, style, children, ...props }) {
  const locale = useLocale();
  const pathname = usePathname() ?? '';
  const href = localizePath(locale, to);
  const isActive = end
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);
  const state = { isActive, isPending: false };

  return (
    <NextLink
      href={href}
      aria-current={isActive ? 'page' : undefined}
      className={typeof className === 'function' ? className(state) : className}
      style={typeof style === 'function' ? style(state) : style}
      {...props}>
      {typeof children === 'function' ? children(state) : children}
    </NextLink>
  );
}

/** navigate('/ruta'), navigate('/ruta', { replace: true }), navigate(-1) */
export function useNavigate() {
  const router = useRouter();
  const locale = useLocale();
  return useMemo(
    () => (to, options) => {
      if (typeof to === 'number') {
        if (to < 0) router.back();
        else if (to > 0) router.forward();
        return;
      }
      const target = localizePath(locale, to);
      if (options?.replace) router.replace(target);
      else router.push(target);
    },
    [router, locale]
  );
}

export function useParams() {
  const { lang, ...params } = useNextParams() ?? {};
  return params;
}

/**
 * pathname SIN prefijo de idioma ('/fr/about' -> '/about').
 * No se lee `search` a propósito: useSearchParams() obligaría a envolver en
 * <Suspense> y rompería el prerenderizado de todas las páginas.
 */
export function useLocation() {
  const raw = usePathname() ?? '';
  const pathname = stripLocale(raw);
  return useMemo(
    () => ({ pathname, search: '', hash: '', state: null, key: raw }),
    [pathname, raw]
  );
}
