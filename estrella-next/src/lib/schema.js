import { SITE_NAME, SITE_URL, absUrl } from '@/lib/site';
import { DEFAULT_CONTACT } from '@/lib/contact';

// Datos de la empresa para schema.org. Referenciada con @id desde las propiedades (brand/provider).
export const ORG_ID = `${SITE_URL}/#organization`;

export function organizationNode(contact = DEFAULT_CONTACT, brand = null) {
  const custom = brand?.isCustomName;
  const abs = absUrl;
  return {
    '@type': 'LocalBusiness',
    '@id': ORG_ID,
    name: custom ? brand.name : SITE_NAME,
    url: SITE_URL,
    logo: abs(brand?.logoDark || '/assets/estrellaLogo.png'),
    image: abs(brand?.ogImage || '/og-default.jpg'),
    telephone: String(contact.phone || DEFAULT_CONTACT.phone).replace(/[^\d+]/g, ''),
    email: contact.email || DEFAULT_CONTACT.email,
    areaServed: 'Costa Blanca, Alicante, España',
    address: { '@type': 'PostalAddress', addressRegion: 'Alicante', addressCountry: 'ES' },
    sameAs: [contact.facebook, contact.instagram].filter(Boolean),
  };
}

export function jsonLdScript(data) {
  // "<" escapado para que ningún texto pueda cerrar el <script>
  return { __html: JSON.stringify(data).replace(/</g, '\\u003c') };
}
