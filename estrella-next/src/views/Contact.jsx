'use client';

import { FaFacebookSquare, FaInstagram, FaWhatsapp, FaMapMarkerAlt, FaPhoneAlt, FaEnvelope } from 'react-icons/fa';
import ContactForm from '../components/ContactForm';
import PageHero from '../components/PageHero';
import { useT } from '@/i18n/client';
import { useContact, useBrand } from '../components/SiteSettingsProvider';
import { addressLines, telHref, waHref } from '@/lib/contact';

const InfoCard = ({ icon: Icon, children }) => (
  <div className='flex gap-4 rounded-2xl bg-white p-5 shadow-md ring-1 ring-black/5'>
    <span className='grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand'>
      <Icon size={20} aria-hidden />
    </span>
    <div className='text-gray-700 leading-relaxed'>{children}</div>
  </div>
);

const Contact = () => {
  const t = useT('contact');
  const c = useContact();
  const brand = useBrand();
  const custom = addressLines(c.address);
  const lines = custom.length ? custom : t.raw('address.lines');
  return (
    <>
      <PageHero title={t('title')}>
        {t('intro.before')}{' '}
        <a href={`mailto:${c.email}`} className='underline underline-offset-4 font-semibold'>
          {t('intro.emailLink')}
        </a>
      </PageHero>
      <div className='mx-auto grid w-full max-w-7xl gap-8 px-4 py-8 md:py-12 lg:grid-cols-[minmax(0,1fr)_380px]'>
        <div className='rounded-2xl bg-white p-5 shadow-lg ring-1 ring-black/5 md:p-8'>
          <ContactForm idPrefix='contact' />
          {!brand.isCustomName && <p className='mt-8 border-t border-gray-100 pt-6 font-serif text-gray-600'>{t('registration')}</p>}
          <p className='mt-3 font-serif italic text-gray-700'>{t('closing')}</p>
        </div>

        <aside className='space-y-4'>
          <InfoCard icon={FaMapMarkerAlt}>
            <p className='font-semibold text-gray-900'>{t('address.intro')}</p>
            {lines.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </InfoCard>
          <InfoCard icon={FaPhoneAlt}>
            <p>{t('urgent')}</p>
            <a href={telHref(c.phone)} className='mt-1 inline-block font-semibold text-brand'>
              {c.phone}
            </a>
          </InfoCard>
          <InfoCard icon={FaEnvelope}>
            <a href={`mailto:${c.email}`} className='font-semibold text-brand'>
              {c.email}
            </a>
          </InfoCard>
          {c.whatsapp && (
            <InfoCard icon={FaWhatsapp}>
              <a href={waHref(c.whatsapp)} target='_blank' rel='noopener noreferrer' className='font-semibold text-brand'>
                WhatsApp · {c.whatsapp}
              </a>
            </InfoCard>
          )}
          {c.facebook && (
            <InfoCard icon={FaFacebookSquare}>
              <a href={c.facebook} target='_blank' rel='noopener noreferrer' className='font-semibold text-brand'>
                {t('shareFacebook')}
              </a>
            </InfoCard>
          )}
          {c.instagram && (
            <InfoCard icon={FaInstagram}>
              <a href={c.instagram} target='_blank' rel='noopener noreferrer' className='font-semibold text-brand'>
                Instagram
              </a>
            </InfoCard>
          )}
        </aside>
      </div>
    </>
  );
};

export default Contact;
