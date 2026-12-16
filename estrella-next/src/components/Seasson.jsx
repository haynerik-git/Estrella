'use client';

import React from 'react';
import { FaInfoCircle } from 'react-icons/fa';
import { useT } from '@/i18n/client';

const Price = ({ value, unit }) => (
  <>
    <span className='text-3xl md:text-4xl font-semibold'>{value} €</span>
    <span className='block text-xs uppercase tracking-wider opacity-80 mt-0.5'>{unit}</span>
  </>
);

// Bloque de precios: una tarjeta por temporada (baja / media / alta) + precio mensual opcional.
const Seasson = ({ priceLow, priceMedium, priceHigh, priceMonth }) => {
  const t = useT('property');
  const tServices = useT('services'); // frase informativa sobre estancias cortas (namespace "services")
  const seasons = [
    { key: 'low', price: priceLow, footer: 'bg-season-low' },
    { key: 'medium', price: priceMedium, footer: 'bg-brand' },
    { key: 'high', price: priceHigh, footer: 'bg-brand-dark' },
  ].filter((s) => Number(s.price) > 0); // precio 0 / vacio: no se muestra

  return (
    <div className='w-full'>
      <p className='text-center font-serif italic text-lg md:text-xl text-gray-800'>
        {t('seasons.minStay')}
      </p>
      <p className='mx-auto mb-5 mt-2 flex max-w-2xl items-start justify-center gap-2 text-center text-sm leading-relaxed text-gray-600'>
        <FaInfoCircle aria-hidden className='mt-0.5 shrink-0 text-brand' />
        <span>{tServices('stay.shortStay')}</span>
      </p>
      <div className='flex flex-wrap justify-center gap-4'>
        {seasons.map(({ key, price, footer }) => (
          <div
            key={key}
            className='flex w-full flex-col overflow-hidden rounded-2xl bg-white sm:w-[calc((100%-2rem)/3)] shadow-lg ring-1 ring-black/5 transition hover:-translate-y-1 hover:shadow-xl'>
            <div className='flex-1 px-5 pt-6 pb-5 text-center'>
              <h3 className='text-2xl md:text-3xl font-bold text-gray-900'>{t(`seasons.${key}Name`)}</h3>
              <p className='mt-3 text-sm md:text-base leading-relaxed text-gray-500'>{t(`seasons.${key}Dates`)}</p>
            </div>
            <div className={`${footer} px-5 py-4 text-center text-white`}>
              <Price value={price} unit={t('seasons.perNight')} />
            </div>
          </div>
        ))}
      </div>
      {Number(priceMonth) > 0 ? (
        <div className='mt-4 flex w-full flex-col items-center justify-between gap-2 rounded-2xl bg-brand-soft px-6 py-4 text-brand sm:flex-row'>
          <div className='text-center sm:text-left'>
            <p className='text-lg font-bold'>{t('seasons.monthName')}</p>
            <p className='text-sm text-gray-600'>{t('seasons.monthNote')}</p>
          </div>
          <p className='text-center sm:text-right'>
            <span className='text-3xl font-semibold'>{priceMonth} €</span>
            <span className='block text-xs uppercase tracking-wider opacity-80'>{t('seasons.perMonth')}</span>
          </p>
        </div>
      ) : null}
    </div>
  );
};

export default Seasson;
