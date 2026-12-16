import '../globals.css';
import Script from 'next/script';
import Providers from './providers';
import { fetchHouses, fetchContact, fetchBrand } from '@/lib/api-server';
import { brandCss, googleFontsHref } from '@/lib/brand';
import { SITE_NAME, SITE_URL, absUrl } from '@/lib/site';
import { locales, ogLocales } from '@/i18n/config';
import { CORE_NAMESPACES, loadMessages } from '@/i18n/loaders';
import { getLang, getTranslator } from '@/i18n/server';

// Las páginas se regeneran como máximo cada 60 s (ISR): HTML listo para los
// buscadores, sin consultar la base de datos en cada visita.
export const revalidate = 60;

// Una versión estática por idioma
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }) {
  const lang = await getLang(params);
  const [t, brand] = await Promise.all([getTranslator(lang, 'meta'), fetchBrand()]);
  const siteName = brand.isCustomName ? brand.name : SITE_NAME;
  const ogImage = absUrl(brand.ogImage || '/og-default.jpg');
  const isDefaultOg = ogImage === absUrl('/og-default.jpg');
  // Con un nombre propio, el titulo es "Nombre - eslogan" (o solo el nombre) y la plantilla "%s | Nombre"
  const title = brand.isCustomName ? (brand.slogan[lang] ? `${brand.name} - ${brand.slogan[lang]}` : brand.name) : t('site.title');
  const template = brand.isCustomName ? `%s | ${brand.name}` : t('site.titleTemplate');

  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template },
    description: t('site.description'),
    applicationName: siteName,
    ...(brand.favicon ? { icons: { icon: brand.favicon, shortcut: brand.favicon, apple: brand.favicon } } : {}),
    openGraph: {
      type: 'website',
      siteName,
      locale: ogLocales[lang],
      title,
      description: t('site.description'),
      images: [{ url: ogImage, ...(isDefaultOg ? { width: 1200, height: 630, type: 'image/jpeg' } : {}), alt: t('site.imageAlt') }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: t('site.description'),
      images: [ogImage],
    },
  };
}

const GA_ID = process.env.NEXT_PUBLIC_GA_ID || 'G-YZ2Y8H7YN4';

export default async function RootLayout({ children, params }) {
  const lang = await getLang(params);

  // Lista de propiedades y diccionarios cargados en el servidor: el HTML inicial ya los incluye.
  // houses === null => backend no disponible; el cliente la pedirá al montar.
  const [houses, messages, contact, brand] = await Promise.all([
    fetchHouses(),
    loadMessages(lang, CORE_NAMESPACES),
    fetchContact(),
    fetchBrand(),
  ]);
  const themeCss = brandCss(brand.theme);
  const fontsHref = googleFontsHref(brand.theme);

  return (
    <html lang={lang}>
      <head>
        <link
          rel='preconnect'
          href='https://fonts.googleapis.com'
        />
        <link
          rel='preconnect'
          href='https://fonts.gstatic.com'
          crossOrigin='anonymous'
        />
        <link
          rel='stylesheet'
          href='https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500..700;1,500..700&family=Italianno&family=Carlito:ital,wght@0,400;0,700;1,400;1,700&family=Tangerine:wght@400;700&display=swap'
        />
        {fontsHref && (
          <link
            rel='stylesheet'
            href={fontsHref}
          />
        )}
        {/* Colores, fuentes, redondeo y sombras de la marca (valores validados en brandCss) */}
        {themeCss && <style dangerouslySetInnerHTML={{ __html: themeCss }} />}
      </head>
      <body>
        <div id='root'>
          <Providers
            locale={lang}
            messages={messages}
            initialHouses={houses}
            contact={contact}
            brand={brand}>
            {children}
          </Providers>
        </div>
        {/* Google Analytics (GA4). ID configurable con NEXT_PUBLIC_GA_ID */}
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
          strategy="afterInteractive"
        />
        <Script id="ga-init" strategy="afterInteractive">{`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_ID}');
        `}</Script>
      </body>
    </html>
  );
}
