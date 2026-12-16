'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { defaultLocale } from './config';
import { loadMessages } from './loaders';
import { createTranslator } from './translate';

const I18nContext = createContext({ locale: defaultLocale, messages: {}, brandName: '' });

/** Raíz: la monta app/[lang]/providers.jsx con los diccionarios del idioma activo. */
export function I18nProvider({ locale, messages, brandName = '', children }) {
  const value = useMemo(() => ({ locale, messages, brandName }), [locale, messages, brandName]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

/** Añade namespaces extra a los del layout (about, contact, places...) para una página. */
export function I18nExtra({ messages, children }) {
  const parent = useContext(I18nContext);
  const value = useMemo(
    () => ({ locale: parent.locale, brandName: parent.brandName, messages: { ...parent.messages, ...messages } }),
    [parent, messages]
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export const useLocale = () => useContext(I18nContext).locale;

/** const t = useT('common');  t('nav.home')  |  t('hello', { name })  |  t.raw('list') */
export function useT(namespace) {
  const { messages, brandName } = useContext(I18nContext);
  return useMemo(() => createTranslator(messages, namespace, brandName), [messages, namespace, brandName]);
}

/**
 * Para textos pesados que no deben ir en el HTML de todas las páginas (textos legales):
 * se descargan solo cuando `enabled` pasa a true. Devuelve null mientras carga.
 */
export function useLazyT(namespace, enabled = true) {
  const { locale, messages, brandName } = useContext(I18nContext);
  const [loaded, setLoaded] = useState(null);

  useEffect(() => {
    if (!enabled || messages[namespace]) return;
    let cancelled = false;
    loadMessages(locale, [namespace]).then((m) => {
      if (!cancelled) setLoaded(m);
    });
    return () => {
      cancelled = true;
    };
  }, [enabled, locale, namespace, messages]);

  return useMemo(() => {
    const source = messages[namespace] ? messages : loaded;
    return source?.[namespace] ? createTranslator(source, namespace, brandName) : null;
  }, [messages, loaded, namespace, brandName]);
}
