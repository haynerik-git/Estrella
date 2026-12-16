import Component from '@/components/ReservationForm';
import { getLang, getTranslator } from '@/i18n/server';

export async function generateMetadata({ params }) {
  const lang = await getLang(params);
  const t = await getTranslator(lang, 'meta');
  return {
    title: t('pages.reserve.title'),
    description: t('pages.reserve.description'),
    robots: { index: false, follow: false },
  };
}

export default async function Page({ params }) {
  await getLang(params);
  return <Component />;
}
