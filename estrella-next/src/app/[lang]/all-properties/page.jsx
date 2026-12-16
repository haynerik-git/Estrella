import Component from '@/components/AllPropertys';
import { getLang, getTranslator } from '@/i18n/server';
import { buildAlternates } from '@/i18n/config';

export async function generateMetadata({ params }) {
  const lang = await getLang(params);
  const t = await getTranslator(lang, 'meta');
  return {
    title: t('pages.allProperties.title'),
    description: t('pages.allProperties.description'),
    alternates: buildAlternates(lang, '/all-properties'),
  };
}

export default async function Page({ params }) {
  await getLang(params);
  return <Component />;
}
