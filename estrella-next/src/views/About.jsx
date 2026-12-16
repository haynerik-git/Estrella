'use client';

import { FaFacebookSquare } from 'react-icons/fa';
import ServiciosExtra from '../components/ServiciosExtra';
import PageHero from '../components/PageHero';
import { useT } from '@/i18n/client';

const SectionTitle = ({ children }) => (
  <h2 className='mb-4 flex items-center gap-3 font-cinzel text-2xl font-semibold text-brand'>
    <span className='h-8 w-1 rounded-full bg-brand' aria-hidden />
    {children}
  </h2>
);

const About = () => {
  const t = useT('about');
  return (
    <>
      <PageHero title={t('title')}>{t('intro')}</PageHero>
      <div className='mx-auto grid w-full max-w-7xl gap-8 px-4 py-8 md:py-12 lg:grid-cols-[minmax(0,1fr)_380px]'>
        <article className='space-y-10'>
          <section className='rounded-2xl bg-white p-6 shadow-lg ring-1 ring-black/5 md:p-8'>
            <SectionTitle>{t('people.title')}</SectionTitle>
            <div className='space-y-4 font-serif text-base leading-relaxed text-gray-700 md:text-lg'>
              {t.raw('people.story').map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
            <p className='mt-6 rounded-xl bg-brand-soft px-4 py-3 font-serif text-sm text-gray-700 md:text-base'>
              {t('people.registration')}
            </p>
          </section>

          <section className='rounded-2xl bg-white p-6 shadow-lg ring-1 ring-black/5 md:p-8'>
            <SectionTitle>{t('offer.title')}</SectionTitle>
            <div className='space-y-4 font-serif text-base leading-relaxed text-gray-700 md:text-lg'>
              {t.raw('offer.paragraphs').map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </section>
        </article>

        <aside className='space-y-6'>
          <ServiciosExtra />
          <a
            href='https://www.facebook.com/Estrella-Service-Costa-Blanca-108404487437777'
            target='_blank'
            rel='noopener noreferrer'
            className='flex items-center gap-3 rounded-2xl bg-white p-4 font-semibold text-brand shadow-md ring-1 ring-black/5 hover:shadow-lg'>
            <FaFacebookSquare size={30} aria-hidden />
            {t('shareFacebook')}
          </a>
        </aside>
      </div>
    </>
  );
};

export default About;
