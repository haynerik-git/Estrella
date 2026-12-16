'use client';

import { Link } from '@/lib/router';
import { useT, useLocale } from '@/i18n/client';
import { useBrand, useContact } from './SiteSettingsProvider';
import { waHref, telHref } from '@/lib/contact';
import { FaEuroSign, FaHeadset, FaConciergeBell, FaMapMarkedAlt, FaWhatsapp, FaPhoneAlt, FaArrowRight } from 'react-icons/fa';
import { cabeceraCalpe } from '../data/calpe';
import { cabeceraAltea } from '../data/altea';
import { cabeceraMoraira } from '../data/moraira';
import { cabeceraBenissa } from '../data/benissa';

// Trazo de color de acento bajo los titulos de seccion
export const AccentBar = ({ className = '' }) => (
  <span className={`block h-[3px] w-14 rounded-full bg-brand-accent ${className}`} aria-hidden />
);

const Kicker = ({ children }) => (
  <p className='text-xs font-bold uppercase tracking-[0.28em] text-brand-accent'>{children}</p>
);

// Texto propio de la marca (por idioma) o, si esta vacio, el de la web
const own = (map, locale, fallback) => (map?.[locale] && map[locale].trim() ? map[locale] : fallback);

const WHY_ICONS = [FaEuroSign, FaHeadset, FaConciergeBell, FaMapMarkedAlt];

export function WhySection() {
  const t = useT('home');
  const locale = useLocale();
  const { home } = useBrand();
  const c = home.why;
  if (!c.enabled) return null;
  return (
    <section className='w-full bg-sand py-12' aria-labelledby='why-title'>
      <div className='container mx-auto px-4'>
        <Kicker>{t('sections.why.kicker')}</Kicker>
        <h2 id='why-title' className='mt-1 text-3xl md:text-4xl font-cinzel font-semibold text-brand-dark'>
          {own(c.title, locale, t('sections.why.title'))}
        </h2>
        <AccentBar className='mt-3' />
        <ul className='mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4'>
          {WHY_ICONS.map((Icon, i) => (
            <li key={i} className='rounded-2xl bg-white p-6 shadow-sm'>
              <div className='flex items-center gap-3'>
                <span className='grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand'>
                  <Icon size={18} aria-hidden />
                </span>
                <h3 className='text-lg font-semibold leading-snug text-gray-900'>{own(c.items[i].title, locale, t(`sections.why.i${i + 1}.title`))}</h3>
              </div>
              <p className='mt-3 text-sm leading-relaxed text-gray-600'>{own(c.items[i].text, locale, t(`sections.why.i${i + 1}.text`))}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const CITIES = [
  { id: 'calpe', name: 'Calpe', to: '/visit-calpe', image: cabeceraCalpe.image },
  { id: 'altea', name: 'Altea', to: '/visit-altea', image: cabeceraAltea.image },
  { id: 'moraira', name: 'Moraira', to: '/visit-moraira', image: cabeceraMoraira.image },
  { id: 'benissa', name: 'Benissa', to: '/visit-benissa', image: cabeceraBenissa.image },
];

export function DestinationsSection() {
  const t = useT('home');
  const locale = useLocale();
  const { home } = useBrand();
  const c = home.dest;
  if (!c.enabled) return null;
  return (
    <section className='w-full bg-brand-soft py-12' aria-labelledby='dest-title'>
      <div className='container mx-auto px-4'>
        <Kicker>{t('sections.dest.kicker')}</Kicker>
        <h2 id='dest-title' className='mt-1 text-3xl md:text-4xl font-cinzel font-semibold text-brand'>
          {own(c.title, locale, t('places.title'))}
        </h2>
        <AccentBar className='mt-3' />
        <p className='mt-3 text-base md:text-lg font-serif text-gray-600'>{t('places.subtitle')}</p>
        <ul className='mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4'>
          {CITIES.map((city) => (
            <li key={city.id}>
              <Link
                to={city.to}
                className='group relative block aspect-square overflow-hidden rounded-2xl bg-gray-200 md:aspect-[3/4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'>
                <img
                  src={city.image}
                  alt={city.name}
                  loading='lazy'
                  className='h-full w-full object-cover transition duration-500 group-hover:scale-105'
                />
                <span className='absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent' aria-hidden />
                <span className='absolute inset-x-0 bottom-0 p-4 text-white'>
                  <span className='block font-cinzel text-2xl font-semibold leading-tight'>{city.name}</span>
                  <span className='mt-1 flex items-center gap-1.5 text-xs font-semibold opacity-90'>
                    {t('visit.discover')} <FaArrowRight size={10} aria-hidden className='transition group-hover:translate-x-1' />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function CtaBanner() {
  const t = useT('home');
  const locale = useLocale();
  const { home } = useBrand();
  const contact = useContact();
  const c = home.cta;
  if (!c.enabled) return null;
  return (
    <section className='w-full px-4 pb-4 pt-2'>
      <div className='container mx-auto'>
        <div className='flex flex-col items-start justify-between gap-6 rounded-3xl bg-gradient-to-r from-brand-dark to-brand px-6 py-9 text-white md:flex-row md:items-center md:px-10'>
          <div>
            <h2 className='text-2xl md:text-4xl font-cinzel font-semibold leading-tight'>{own(c.title, locale, t('sections.cta.title'))}</h2>
            <p className='mt-2 text-sm md:text-base opacity-90'>{own(c.text, locale, t('sections.cta.text'))}</p>
          </div>
          <div className='flex flex-wrap gap-3'>
            <Link to='/contact' className='rounded-full bg-white px-6 py-3 text-sm font-bold text-brand-dark shadow-sm transition hover:bg-brand-soft'>
              {t('sections.cta.contact')}
            </Link>
            {contact.whatsapp ? (
              <a href={waHref(contact.whatsapp)} target='_blank' rel='noopener noreferrer'
                className='inline-flex items-center gap-2 rounded-full bg-[#25d366] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:brightness-95'>
                <FaWhatsapp size={18} aria-hidden /> {t('sections.cta.whatsapp')}
              </a>
            ) : (
              <a href={telHref(contact.phone)}
                className='inline-flex items-center gap-2 rounded-full border border-white/70 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10'>
                <FaPhoneAlt size={14} aria-hidden /> {contact.phone}
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
