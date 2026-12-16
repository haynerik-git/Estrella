import { notFound } from 'next/navigation';
import PropertyPage from '@/views/PropertyPage';
import { fetchHouses, fetchContact, fetchBrand, pickShareImage } from '@/lib/api-server';
import { SITE_NAME, SITE_URL, absUrl } from '@/lib/site';
import { ORG_ID, organizationNode, jsonLdScript } from '@/lib/schema';
import { buildAlternates, ogLocales } from '@/i18n/config';
import { localizeHouse } from '@/i18n/house';
import { getLang, getTranslator } from '@/i18n/server';
import { I18nExtra } from '@/i18n/client';
import { loadMessages } from '@/i18n/loaders';

async function getHouse(id, lang) {
  const houses = await fetchHouses();
  // houses === null: backend caído. No se devuelve 404 por un fallo temporal.
  if (houses === null) return { loaded: false, house: null };
  const house = houses.find((h) => h._id === id) ?? null;
  return { loaded: true, house: localizeHouse(house, lang) };
}

function cut(text = '', max = 160) {
  const clean = String(text).replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
}

export async function generateMetadata({ params }) {
  const lang = await getLang(params);
  const { id } = await params;
  const [{ house }, brand] = await Promise.all([getHouse(id, lang), fetchBrand()]);

  if (!house) {
    return { title: brand.name, robots: { index: false, follow: true } };
  }

  const description = cut(house.shortDescription || house.description);
  // Si la propiedad no tiene foto se usa la imagen por defecto del sitio (JPG 1200x630)
  const shared = await pickShareImage(house.images);
  const image = absUrl(shared || '/og-default.jpg');
  const imgDims = shared ? {} : { width: 1200, height: 630, type: 'image/jpeg' };
  const path = `/property/${house._id}`;

  return {
    title: house.title,
    description,
    alternates: buildAlternates(lang, path),
    openGraph: {
      type: 'website',
      title: house.title,
      description,
      url: `/${lang}${path}`,
      siteName: brand.isCustomName ? brand.name : SITE_NAME,
      locale: ogLocales[lang],
      images: [{ url: image, ...imgDims, alt: house.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: house.title,
      description,
      images: [image],
    },
  };
}

// Datos estructurados (schema.org) para resultados enriquecidos de Google:
//  - VacationRental + Accommodation: ficha del alojamiento (fotos, ubicación, capacidad, equipamiento)
//  - Product + AggregateOffer: precio "desde / hasta" por noche (EUR)
//  - BreadcrumbList: ruta de navegación en el resultado
//  - LocalBusiness: la empresa (referenciada con @id)
// Solo se publican datos reales de la propiedad: no hay valoraciones inventadas.
function buildJsonLd(house, lang, homeLabel, contact, brand) {
  const amenities = [
    ['wifi', 'Wifi'],
    ['picina', 'Pool'],
    ['acc', 'Air conditioning'],
    ['parking', 'Parking'],
    ['chimenea', 'Fireplace'],
    ['calefaccion', 'Heating'],
    ['garage', 'Garage'],
    ['bbq', 'Barbecue'],
    ['jardin', 'Garden'],
    ['terraza', 'Terrace'],
    ['mascotas', 'Pets allowed'],
    ['tvSatelite', 'Satellite TV'],
    ['lavadora', 'Washing machine'],
    ['cocina', 'Kitchen'],
    ['frigorifico', 'Fridge'],
    ['lavavajillas', 'Dishwasher'],
    ['microondas', 'Microwave'],
    ['horno', 'Oven'],
    ['cafetera', 'Coffee maker'],
    ['cinema', 'Home cinema'],
  ]
    .filter(([key]) => house[key])
    .map(([, name]) => ({ '@type': 'LocationFeatureSpecification', name, value: true }));

  const url = `${SITE_URL}/${lang}/property/${house._id}`;
  const area = parseFloat(house.mts2);
  const lat = parseFloat(house.latitude);
  const lon = parseFloat(house.longitude);
  const hasGeo = Number.isFinite(lat) && Number.isFinite(lon);
  const description = cut(house.description || house.shortDescription, 500);
  const images = Array.isArray(house.images) ? house.images.filter(Boolean) : [];

  const accommodation = {
    '@type': 'Accommodation',
    additionalType: 'EntirePlace',
    numberOfBedrooms: Number(house.habitaciones) || undefined,
    numberOfBathroomsTotal: Number(house.toilet) || undefined,
    occupancy: { '@type': 'QuantitativeValue', value: Number(house.huespedes) || undefined },
    ...(Number.isFinite(area) && {
      floorSize: { '@type': 'QuantitativeValue', value: area, unitCode: 'MTK' },
    }),
    ...(amenities.length > 0 && { amenityFeature: amenities }),
  };

  const vacationRental = {
    '@type': 'VacationRental',
    '@id': `${url}#rental`,
    name: house.title,
    identifier: String(house._id),
    description,
    url,
    inLanguage: lang,
    ...(images.length > 0 && { image: images }),
    ...(hasGeo && { latitude: lat, longitude: lon, geo: { '@type': 'GeoCoordinates', latitude: lat, longitude: lon } }),
    address: { '@type': 'PostalAddress', addressRegion: 'Alicante', addressCountry: 'ES' },
    containsPlace: accommodation,
    brand: { '@id': ORG_ID },
  };

  // Precios por noche por temporada (solo los que existan)
  const seasons = [
    ['Low season', house.priceLow],
    ['Mid season', house.priceMedium],
    ['High season', house.priceHigh],
  ].filter(([, v]) => Number(v) > 0);
  const prices = seasons.map(([, v]) => Number(v));

  const product =
    prices.length > 0
      ? {
          '@type': 'Product',
          '@id': `${url}#product`,
          name: house.title,
          description,
          url,
          ...(images.length > 0 && { image: images }),
          brand: { '@id': ORG_ID },
          offers: {
            '@type': 'AggregateOffer',
            priceCurrency: 'EUR',
            lowPrice: Math.min(...prices),
            highPrice: Math.max(...prices),
            offerCount: seasons.length,
            availability: 'https://schema.org/InStock',
            url,
            offers: seasons.map(([name, v]) => ({
              '@type': 'Offer',
              name,
              price: Number(v),
              priceCurrency: 'EUR',
              availability: 'https://schema.org/InStock',
              url,
              priceSpecification: {
                '@type': 'UnitPriceSpecification',
                price: Number(v),
                priceCurrency: 'EUR',
                unitCode: 'DAY',
                unitText: 'night',
              },
            })),
          },
        }
      : null;

  const breadcrumb = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: homeLabel, item: `${SITE_URL}/${lang}` },
      { '@type': 'ListItem', position: 2, name: house.title, item: url },
    ],
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [organizationNode(contact, brand), vacationRental, ...(product ? [product] : []), breadcrumb],
  };
}

export default async function Page({ params }) {
  const lang = await getLang(params);
  const { id } = await params;
  const { loaded, house } = await getHouse(id, lang);
  const extra = await loadMessages(lang, ['services', 'contact']);
  const tCommon = await getTranslator(lang, 'common');
  const [contact, brand] = await Promise.all([fetchContact(), fetchBrand()]);

  if (loaded && !house) notFound();

  return (
    <>
      {house && (
        <script type='application/ld+json' dangerouslySetInnerHTML={jsonLdScript(buildJsonLd(house, lang, tCommon('navbar.home'), contact, brand))} />
      )}
      <I18nExtra messages={extra}>
        <PropertyPage />
      </I18nExtra>
    </>
  );
}
