'use client';

import { useState } from 'react';
import { Link } from '@/lib/router';
import { localizeHouse } from '@/i18n/house';
import { CARD_IMAGE_CLASS, CARD_STYLE_CLASS, CARD_STYLE_HOVER } from '@/lib/brand';
import { houseBadges, priceFrom } from '@/lib/house-cards';
import { LiaDoorOpenSolid } from 'react-icons/lia';
import { GoPeople } from 'react-icons/go';
import { GiResize, GiBathtub } from 'react-icons/gi';

const PILL = 'inline-block bg-brand text-white font-semibold py-2.5 px-5 rounded-full text-xs tracking-wide shadow-sm transition-colors group-hover:bg-brand-dark';

// Foto de la tarjeta: una sola imagen o carrusel (flechas y puntos). Solo se carga la foto visible.
function Photo({ house, title, t, carousel, imgClass, wrapClass = '', zoom, children }) {
  const images = Array.isArray(house.images) ? house.images : [];
  const [i, setI] = useState(0);
  const many = carousel && images.length > 1;
  const step = (d) => (e) => { e.preventDefault(); e.stopPropagation(); setI((v) => (v + d + images.length) % images.length); };
  const btn = 'absolute top-1/2 -translate-y-1/2 z-20 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-gray-800 shadow-md md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity';
  return (
    <div className={`relative overflow-hidden ${wrapClass}`}>
      <img
        className={`${imgClass} object-cover transition-transform duration-500 ${zoom ? 'group-hover:scale-105' : ''}`}
        src={images[i] ?? images[0]}
        loading='lazy'
        alt={title}
      />
      {children}
      {many && (
        <>
          <button type='button' aria-label={t('card.prev')} onClick={step(-1)} className={`${btn} left-2`}>‹</button>
          <button type='button' aria-label={t('card.next')} onClick={step(1)} className={`${btn} right-2`}>›</button>
          <div className='absolute bottom-2 left-1/2 -translate-x-1/2 z-20 flex gap-1 pointer-events-none' aria-hidden>
            {images.slice(0, 6).map((_, k) => <span key={k} className={`h-1.5 w-1.5 rounded-full ${k === i % 6 ? 'bg-white' : 'bg-white/50'}`} />)}
          </div>
        </>
      )}
    </div>
  );
}

const Badges = ({ list, floating }) => !list.length ? null : (
  <div className={floating ? 'absolute top-2.5 left-2.5 z-20 flex flex-wrap gap-1.5 pointer-events-none' : 'flex flex-wrap gap-1.5'}>
    {list.map((b) => (
      <span key={b} className={floating ? 'rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-brand-dark shadow-md' : 'rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-semibold text-brand-dark'}>{b}</span>
    ))}
  </div>
);

const Price = ({ value, t, light }) => value == null ? null : (
  <div className={`text-xs ${light ? 'text-white/80' : 'text-gray-500'}`}>
    {t('card.from')} <b className={`text-base ${light ? 'text-white' : 'text-gray-900'}`}>{value} €</b> / {t('card.night')}
  </div>
);

/**
 * Tarjeta de villa (vista pura). La usan la web, el listado y la vista previa del panel.
 * brand = marca ya resuelta (mergeBrand). preview = sin enlace (en el panel).
 */
export default function HouseCardView({ house, brand, t, locale, preview = false, onOpen }) {
  const shown = localizeHouse(house, locale);
  const { cards, theme } = brand;
  const { show } = cards;
  const model = cards.model;
  const zoom = cards.hover !== 'none';
  const lift = cards.hover === 'lift';
  const carousel = cards.photos === 'carousel';
  const price = show.price ? priceFrom(house) : null;
  const badges = show.badges ? houseBadges(house, t) : [];
  const ratio = (fallback) => CARD_IMAGE_CLASS[theme.cardImageSet ? theme.cardImage : fallback] || CARD_IMAGE_CLASS[fallback];
  const style = CARD_STYLE_CLASS[theme.cardStyle] || CARD_STYLE_CLASS.shadow;
  const styleHover = lift ? CARD_STYLE_HOVER[theme.cardStyle] || '' : '';
  const liftCls = lift ? 'hover:-translate-y-1' : '';
  const short = [`${house.habitaciones ?? '-'} ${t('card.bedShort')}`, `${house.huespedes ?? '-'} ${t('card.guestShort')}`, house.mts2 ? `${house.mts2} m²` : null].filter(Boolean);
  const link = preview ? null : (
    <Link to={`/property/${house._id}`} onClick={onOpen} aria-label={shown.title} className='absolute inset-0 z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand rounded-[inherit]' />
  );
  const iconItems = [
    [LiaDoorOpenSolid, house.habitaciones, t('card.bedrooms')],
    [GoPeople, house.huespedes, t('card.guests')],
    [GiResize, house.mts2, t('card.area')],
    [GiBathtub, house.toilet, t('card.bathrooms')],
  ];

  if (model === 'overlay') {
    return (
      <div className={`group relative h-full w-full rounded-2xl overflow-hidden bg-gray-900 text-white transition duration-300 fade-up ${theme.cardStyle === 'outline' ? 'border border-gray-300' : theme.cardStyle === 'flat' ? '' : 'shadow-md'} ${lift ? 'hover:shadow-xl' : ''} ${liftCls}`}>
        {link}
        <Photo house={house} title={shown.title} t={t} carousel={carousel} zoom={zoom} imgClass={`w-full min-h-[17rem] ${ratio('portrait')}`}>
          <div className='absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent pointer-events-none' />
          <Badges list={badges} floating />
          <div className='absolute inset-x-0 bottom-0 z-[5] p-4 pointer-events-none'>
            <div className='font-cinzel font-semibold text-xl leading-snug'>{shown.title}</div>
            {show.description && <p className='mt-1 text-sm text-white/80 line-clamp-2'>{shown.shortDescription}</p>}
            {show.icons && <div className='mt-2 flex flex-wrap gap-x-3 text-xs font-semibold'>{short.map((s) => <span key={s}>{s}</span>)}</div>}
            <div className='mt-2 flex items-end justify-between gap-2'>
              <Price value={price} t={t} light />
              {show.button && <span className='rounded-full bg-white/95 px-4 py-2 text-xs font-semibold text-brand-dark'>{t('card.view')}</span>}
            </div>
          </div>
        </Photo>
      </div>
    );
  }

  if (model === 'row') {
    return (
      <div className={`group relative flex h-full w-full flex-row rounded-2xl overflow-hidden bg-white border transition duration-300 fade-up ${style} ${styleHover} ${liftCls}`}>
        {link}
        <Photo house={house} title={shown.title} t={t} carousel={carousel} zoom={zoom} wrapClass='w-[40%] shrink-0 min-h-[170px]' imgClass='h-full w-full absolute inset-0'>
          {false}
        </Photo>
        <div className='flex min-w-0 flex-1 flex-col px-4 py-3.5'>
          <div className='font-cinzel font-semibold text-lg text-brand leading-snug'>{shown.title}</div>
          {show.description && <p className='mt-1 text-sm text-gray-600 leading-relaxed line-clamp-2 min-h-[2.9rem]'>{shown.shortDescription}</p>}
          {badges.length > 0 && <div className='mt-2'><Badges list={badges} /></div>}
          <div className='mt-auto flex flex-wrap items-end justify-between gap-x-3 gap-y-1 pt-3'>
            {show.icons ? <div className='flex flex-wrap gap-x-3 text-xs font-semibold text-brand'>{short.map((s) => <span key={s}>{s}</span>)}</div> : <span />}
            <Price value={price} t={t} />
          </div>
          {show.button && <div className='pt-2.5'><span className={`${PILL} !py-2 !px-4`}>{t('card.view')}</span></div>}
        </div>
      </div>
    );
  }

  if (model === 'minimal') {
    return (
      <div className={`group relative flex h-full w-full flex-col transition duration-300 fade-up ${liftCls}`}>
        {link}
        <Photo house={house} title={shown.title} t={t} carousel={carousel} zoom={zoom} wrapClass='rounded-2xl' imgClass={`w-full ${ratio('square')}`}>
          <Badges list={badges} floating />
        </Photo>
        <div className='px-0.5 pt-3'>
          <div className='font-cinzel font-semibold text-xl leading-snug text-gray-900'>{shown.title}</div>
          {show.description && <p className='mt-1 text-sm text-gray-600 line-clamp-2 min-h-[2.5rem]'>{shown.shortDescription}</p>}
          {(show.icons || price != null) && (
            <div className='mt-1 text-sm text-gray-500'>
              {show.icons && <span>{short.slice(0, 2).join(' · ')}</span>}
              {show.icons && price != null && ' · '}
              {price != null && <span>{t('card.from')} <b className='text-gray-900'>{price} €</b></span>}
            </div>
          )}
          {show.button && <div className='mt-1.5 text-sm font-semibold text-brand underline-offset-4 group-hover:underline'>{t('card.view')} →</div>}
        </div>
      </div>
    );
  }

  // Clasica
  return (
    <div className={`group relative flex h-full w-full flex-col rounded-2xl overflow-hidden bg-white border transition duration-300 fade-up ${style} ${styleHover} ${liftCls}`}>
      {link}
      <Photo house={house} title={shown.title} t={t} carousel={carousel} zoom={zoom} imgClass={`w-full ${ratio('landscape')}`}>
        <Badges list={badges} floating />
      </Photo>
      <div className='px-5 pt-4 pb-2 flex-grow'>
        <div className='font-cinzel font-semibold text-lg text-brand mb-1.5 leading-snug'>{shown.title}</div>
        {show.description && <p className='text-gray-600 text-sm leading-relaxed line-clamp-3 min-h-[4.3rem]'>{shown.shortDescription}</p>}
      </div>
      {show.icons && (
        <ul className='mx-5 mb-3 grid grid-cols-4 gap-1 border-t border-gray-100 pt-3 text-center text-brand'>
          {iconItems.map(([Icon, value, label]) => (
            <li key={label} className='flex min-w-0 flex-col items-center gap-0.5' title={label}>
              <Icon size={22} aria-hidden />
              <span className='text-sm font-semibold leading-none'>{value ?? '-'}</span>
              <span className='max-w-full truncate text-[10px] leading-tight text-gray-500'>{label}</span>
            </li>
          ))}
        </ul>
      )}
      {price != null && <div className='px-5 pb-2'><Price value={price} t={t} /></div>}
      {show.button ? <div className='px-5 pt-1 pb-5 flex justify-end'><span className={PILL}>{t('card.view')}</span></div> : <div className='pb-3' />}
    </div>
  );
}
