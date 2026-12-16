import Component from '@/views/Home2';
import { getLang } from '@/i18n/server';
import { buildAlternates } from '@/i18n/config';
import { SITE_NAME, SITE_URL } from '@/lib/site';
import { organizationNode, jsonLdScript } from '@/lib/schema';
import { fetchContact, fetchBrand } from '@/lib/api-server';

export async function generateMetadata({ params }) {
  const lang = await getLang(params);
  return {
    alternates: buildAlternates(lang, ''),
  };
}

export default async function Page({ params }) {
  const lang = await getLang(params);
  const [contact, brand] = await Promise.all([fetchContact(), fetchBrand()]);
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      organizationNode(contact, brand),
      { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: SITE_URL, name: brand.isCustomName ? brand.name : SITE_NAME, inLanguage: lang, publisher: { '@id': `${SITE_URL}/#organization` } },
    ],
  };
  return (
    <>
      <script type='application/ld+json' dangerouslySetInnerHTML={jsonLdScript(data)} />
      <Component />
    </>
  );
}
