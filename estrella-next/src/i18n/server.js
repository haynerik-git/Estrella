import { notFound } from 'next/navigation';
import { hasLocale } from './config';
import { loadMessages } from './loaders';
import { createTranslator } from './translate';
import { fetchBrand } from '@/lib/api-server';

/** Para componentes de servidor y generateMetadata: const t = await getTranslator(lang, 'meta') */
export async function getTranslator(locale, namespace) {
  const [messages, brand] = await Promise.all([loadMessages(locale, [namespace]), fetchBrand()]);
  return createTranslator(messages, namespace, brand.name);
}

/** Lee y valida el idioma de la ruta. Un idioma desconocido => 404 (en vez de romper al cargar diccionarios). */
export async function getLang(params) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return lang;
}
