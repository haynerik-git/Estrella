'use client';

import React from 'react';

import { Link, useLocation } from '@/lib/router';
import { useT, useLocale } from '@/i18n/client';
import { useModal } from '../hooks/use-modal-store';
import { useBrand, useContact } from './SiteSettingsProvider';
import { waHref, telHref, addressLines } from '@/lib/contact';
import { FaFacebookSquare, FaInstagram, FaWhatsapp, FaEnvelope, FaPhoneAlt, FaMapMarkerAlt } from 'react-icons/fa';

const linkCls = 'block py-1 text-sm text-white/85 underline-offset-4 transition hover:text-white hover:underline';
const Heading = ({ children }) => (
  <h3 className='mb-3 text-xs font-bold uppercase tracking-[0.18em] text-brand-accent'>{children}</h3>
);

const Footer = () => {
  const location = useLocation();
  const t = useT('common');
  const locale = useLocale();
  const brand = useBrand();
  const contact = useContact();
  const { onOpen } = useModal();
  const isAdminPage = location.pathname.includes('/admin-panel');
  if (isAdminPage) return null;

  const address = addressLines(contact.address);
  const tagline = brand.slogan[locale] || t('footer.tagline');

  return (
    <footer className='footer z-10 mt-auto w-full border-t-4 border-brand-accent bg-brand-dark text-white'>
      <div className='container mx-auto grid grid-cols-1 gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4'>
        <div>
          <img src={brand.logoLight} alt={brand.name} className='mb-3 h-14 w-auto' loading='lazy' />
          <p className='max-w-xs text-sm leading-relaxed text-white/80'>{tagline}</p>
          {(contact.facebook || contact.instagram) && (
            <div className='mt-4 flex gap-3'>
              {contact.facebook && (
                <a href={contact.facebook} target='_blank' rel='noopener noreferrer' aria-label='Facebook' className='text-white/85 transition hover:text-white'>
                  <FaFacebookSquare size={22} />
                </a>
              )}
              {contact.instagram && (
                <a href={contact.instagram} target='_blank' rel='noopener noreferrer' aria-label='Instagram' className='text-white/85 transition hover:text-white'>
                  <FaInstagram size={22} />
                </a>
              )}
            </div>
          )}
        </div>

        <nav aria-label={t('footer.explore')}>
          <Heading>{t('footer.explore')}</Heading>
          <Link to='/' className={linkCls}>{t('navbar.home')}</Link>
          <Link to='/all-properties' className={linkCls}>{t('footer.properties')}</Link>
          <Link to='/about' className={linkCls}>{t('navbar.about')}</Link>
          <Link to='/contact' className={linkCls}>{t('navbar.contact')}</Link>
        </nav>

        <div>
          <Heading>{t('footer.legal')}</Heading>
          <button type='button' onClick={() => onOpen('terms-and-conditions')} className={`${linkCls} cursor-pointer text-left`}>
            {t('footer.terms')}
          </button>
          <button type='button' onClick={() => onOpen('aviso-legal')} className={`${linkCls} cursor-pointer text-left`}>
            {t('footer.privacy')}
          </button>
        </div>

        <div>
          <Heading>{t('footer.contact')}</Heading>
          <ul className='space-y-2 text-sm text-white/85'>
            {contact.email && (
              <li className='flex items-start gap-2'>
                <FaEnvelope className='mt-0.5 shrink-0' aria-hidden />
                <a href={`mailto:${contact.email}`} className='break-all underline-offset-4 hover:text-white hover:underline'>{contact.email}</a>
              </li>
            )}
            {contact.phone && (
              <li className='flex items-start gap-2'>
                <FaPhoneAlt className='mt-0.5 shrink-0' aria-hidden />
                <a href={telHref(contact.phone)} className='underline-offset-4 hover:text-white hover:underline'>{contact.phone}</a>
              </li>
            )}
            {contact.whatsapp && (
              <li className='flex items-start gap-2'>
                <FaWhatsapp className='mt-0.5 shrink-0' aria-hidden />
                <a href={waHref(contact.whatsapp)} target='_blank' rel='noopener noreferrer' className='underline-offset-4 hover:text-white hover:underline'>{contact.whatsapp}</a>
              </li>
            )}
            {address.length > 0 && (
              <li className='flex items-start gap-2'>
                <FaMapMarkerAlt className='mt-0.5 shrink-0' aria-hidden />
                <span>{address.map((l, i) => <span key={i} className='block'>{l}</span>)}</span>
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className='border-t border-white/15'>
        <p className='container mx-auto px-4 py-4 text-center text-xs text-white/70 md:text-left'>{t('footer.copyright')}</p>
      </div>
    </footer>
  );
};

export default Footer;
