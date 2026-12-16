import Component from '@/views/Contact';
import { getLang, getTranslator } from '@/i18n/server';
import { buildAlternates } from '@/i18n/config';
import { I18nExtra } from '@/i18n/client';
import { loadMessages } from '@/i18n/loaders';

export async function generateMetadata({ params }) {
  const lang = await getLang(params);
  const t = await getTranslator(lang, 'meta');
  return {
    title: t('pages.contact.title'),
    description: t('pages.contact.description'),
    alternates: buildAlternates(lang, '/contact'),
  };
}

export default async function Page({ params }) {
  const lang = await getLang(params);
  const extra = await loadMessages(lang, ['contact']);
  return (
    <I18nExtra messages={extra}>
      <Component />
    </I18nExtra>
  );
}
