'use client';

import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from '@/lib/router';
import { useHouses } from '../context/houses-context';
import { useT, useLocale } from '@/i18n/client';
import { localizeHouse } from '@/i18n/house';
import { getDatesBetween } from '../utils/datehelper';

const inputCls =
  'text-xs md:text-sm mt-2 block w-full rounded-md border-0 py-3 pl-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-slate-600 sm:text-sm sm:leading-6';

const PropertySearchHero = ({ filteredHouses, setFilteredHouses }) => {
  const t = useT('home');
  const locale = useLocale();
  const { houses } = useHouses();
  const navigate = useNavigate();
  const [guests, setGuests] = useState('');
  const [arrival, setArrival] = useState('');
  const [departure, setDeparture] = useState('');
  const today = new Date().toISOString().split('T')[0];

  // Los filtros se acumulan: viajeros + disponibilidad (llegada, o llegada-salida)
  const result = useMemo(() => {
    const list = houses || [];
    const n = parseInt(guests, 10);
    const nights = arrival
      ? departure && departure > arrival
        ? getDatesBetween(arrival, departure)
        : [arrival]
      : [];
    return list.filter((h) => {
      if (n > 0 && Number(h.huespedes) < n) return false;
      if (nights.length && nights.some((d) => (h.busyDays || []).includes(d)))
        return false;
      return true;
    });
  }, [houses, guests, arrival, departure]);

  useEffect(() => {
    setFilteredHouses(result);
  }, [result, setFilteredHouses]);
  return (
    <div className='w-full flex flex-col items-center justify-center p-2 mt-4 border border-white/60 rounded-2xl bg-white/95 backdrop-blur shadow-2xl '>
      <div className='w-full p-2 flex flex-col md:flex-row items-center gap-2 justify-center '>
        <div className='w-full  '>
          <select
            key={(filteredHouses || []).map((h) => h._id).join(',')}
            defaultValue=''
            onChange={(e) => {
              console.log(e.target.value);
              navigate(`/property/${e.target.value}`);
            }}
            id='location'
            name='location'
            className='mt-2 block w-full rounded-md border-0 py-3 pl-3 pr-10 text-gray-900 ring-1 ring-inset 
             ring-gray-300 focus:ring-2 focus:ring-slate-600 sm:text-sm sm:leading-6 text-xs md:text-sm '>
            <option
              value=''
              disabled>
              {t('searchHero.selectVilla')}
            </option>
            {filteredHouses &&
              filteredHouses.map((villa) => (
                <option
                  key={villa._id}
                  value={villa._id}>
                  {localizeHouse(villa, locale).title}
                </option>
              ))}
          </select>
        </div>

        <div className='w-full'>
          <input
            type='number'
            id='guests'
            name='guests'
            min='1'
            inputMode='numeric'
            value={guests}
            placeholder={t('searchHero.guests')}
            aria-label={t('searchHero.guests')}
            onChange={(e) => setGuests(e.target.value)}
            className={`${inputCls} pr-3`}
          />
        </div>
        <div className='w-full'>
          <input
            type='date'
            id='arrival'
            name='arrival'
            value={arrival}
            min={today}
            suppressHydrationWarning
            aria-label={t('searchHero.arrival')}
            title={t('searchHero.arrival')}
            onChange={(e) => {
              const v = e.target.value;
              setArrival(v);
              if (departure && v && departure <= v) setDeparture('');
            }}
            className={inputCls}
          />
        </div>
        <div className='w-full'>
          <input
            type='date'
            id='departure'
            name='departure'
            value={departure}
            min={arrival || today}
            suppressHydrationWarning
            aria-label={t('searchHero.departure')}
            title={t('searchHero.departure')}
            onChange={(e) => setDeparture(e.target.value)}
            className={inputCls}
          />
        </div>
      </div>
    </div>
  );
};

export default PropertySearchHero;
