'use client';

import { useEffect, useState } from 'react';
import axios from '@/api/axios';
import { useLocale } from '@/i18n/client';
import { sanitizeHtml } from '@/lib/sanitize-html';

const cache = new Map(); // `${doc}:${lang}` -> { html, at }
const TTL = 60 * 1000;

/**
 * Texto legal personalizado desde el panel. Mientras la ventana esta cerrada no pide nada.
 * `ready` indica que ya hay respuesta; `html` vacio => usar el texto original del diccionario
 * (tambien si el backend no responde).
 */
export function useLegalHtml(doc, enabled) {
  const lang = useLocale();
  const [state, setState] = useState({ ready: false, html: '' });

  useEffect(() => {
    if (!enabled) return undefined;
    const key = `${doc}:${lang}`;
    const hit = cache.get(key);
    if (hit && Date.now() - hit.at < TTL) {
      setState({ ready: true, html: hit.html });
      return undefined;
    }
    let cancelled = false;
    setState({ ready: false, html: '' });
    axios
      .get(`/settings/legal/${doc}`, { params: { lang } })
      .then((res) => {
        const html = sanitizeHtml(res?.data?.html || '');
        cache.set(key, { html, at: Date.now() });
        if (!cancelled) setState({ ready: true, html });
      })
      .catch(() => {
        if (!cancelled) setState({ ready: true, html: '' });
      });
    return () => {
      cancelled = true;
    };
  }, [doc, lang, enabled]);

  return state;
}
