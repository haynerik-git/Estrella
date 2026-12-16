'use client';

import NextLink from 'next/link';
import { usePathname } from 'next/navigation';
import { LOCALE_COOKIE, localeNames, locales, stripLocale } from '@/i18n/config';
import { useLocale, useT } from '@/i18n/client';

/**
 * Selector de idioma. Son enlaces <a> reales (rastreables por Google) hacia la
 * misma página en otro idioma; al hacer clic se guarda la elección en una cookie
 * para que el proxy la respete en la próxima visita.
 */
export default function LanguageSwitcher({ className = '', onNavigate }) {
  const current = useLocale();
  const pathname = usePathname() ?? '/';
  const t = useT('common');
  const path = stripLocale(pathname);
  const suffix = path === '/' ? '' : path;

  // Misma pagina en otro idioma, conservando ?consulta y #ancla (el href del enlace queda limpio para los buscadores)
  const go = (e, locale) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const { search, hash } = window.location;
    if (!search && !hash) return;
    e.preventDefault();
    window.location.assign(`/${locale}${suffix}${search}${hash}`);
  };

  const remember = (locale) => {
    try {
      document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
    } catch {
      /* cookies bloqueadas: la navegación funciona igualmente */
    }
    onNavigate?.();
  };

  return (
    <nav
      aria-label={t('language.label')}
      className={`flex items-center gap-1 text-xs font-semibold ${className}`}>
      {locales.map((locale, index) => (
        <span
          key={locale}
          className='flex items-center gap-1'>
          {index > 0 && <span aria-hidden='true'>|</span>}
          <NextLink
            href={`/${locale}${suffix}`}
            hrefLang={locale}
            lang={locale}
            title={localeNames[locale]}
            aria-current={locale === current ? 'true' : undefined}
            onClick={(e) => { remember(locale); go(e, locale); }}
            className={
              locale === current
                ? 'underline underline-offset-4'
                : 'opacity-70 hover:opacity-100'
            }>
            {locale.toUpperCase()}
          </NextLink>
        </span>
      ))}
    </nav>
  );
}
