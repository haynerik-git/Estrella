import Panel from '@/views/AdminPanelPage';
import ClientOnly from '@/components/ClientOnly';
import { getLang, getTranslator } from '@/i18n/server';
import { I18nExtra } from '@/i18n/client';
import { loadMessages } from '@/i18n/loaders';

export async function generateMetadata({ params }) {
  const lang = await getLang(params);
  const t = await getTranslator(lang, 'admin');
  return {
    title: t('page.default.title'),
    robots: { index: false, follow: false },
  };
}

// El panel carga su propio diccionario (namespace 'admin') en el idioma de la ruta.
export default async function Layout({ children, params }) {
  const lang = await getLang(params);
  const extra = await loadMessages(lang, ['admin']);
  return (
    <I18nExtra messages={extra}>
      <ClientOnly>
        <Panel>{children}</Panel>
      </ClientOnly>
    </I18nExtra>
  );
}
