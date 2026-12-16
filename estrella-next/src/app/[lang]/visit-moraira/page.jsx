import Component from '@/views/MorairaPage';
import { getLang, getTranslator } from '@/i18n/server';
import { buildAlternates } from '@/i18n/config';
import { I18nExtra } from '@/i18n/client';
import { loadMessages } from '@/i18n/loaders';

export async function generateMetadata({ params }) {
  const lang = await getLang(params);
  const t = await getTranslator(lang, 'meta');
  return {
    title: t('pages.moraira.title'),
    description: t('pages.moraira.description'),
    alternates: buildAlternates(lang, '/visit-moraira'),
  };
}

export default async function Page({ params }) {
  const lang = await getLang(params);
  const extra = await loadMessages(lang, ['places']);
  return (
    <I18nExtra messages={extra}>
      <Component />
    </I18nExtra>
  );
}
