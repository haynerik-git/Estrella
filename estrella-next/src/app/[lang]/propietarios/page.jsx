import Component from '@/views/PropietariosPage';
import { getLang, getTranslator } from '@/i18n/server';

export async function generateMetadata({ params }) {
  const lang = await getLang(params);
  const t = await getTranslator(lang, 'meta');
  return {
    title: t('pages.owners.title'),
    description: t('pages.owners.description'),
    robots: { index: false, follow: false },
  };
}

export default async function Page({ params }) {
  await getLang(params);
  return <Component />;
}
