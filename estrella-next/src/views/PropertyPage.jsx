'use client';

import { useEffect } from 'react';

import { useParams } from '@/lib/router';
import { useHouses } from '../context/houses-context';
import CalendarSearch from '../components/CalendarSearch';
import Seasson from '../components/Seasson';
import ServiciosExtra from '../components/ServiciosExtra';
import ContactForm from '../components/ContactForm';
import PropertyImages from '../components/PropertyImages';
import { useT, useLocale } from '@/i18n/client';
import { localizeHouse } from '@/i18n/house';

import { MdOutlineIron, MdOutlinePets, MdOutlineOutdoorGrill, MdOutlinePool, MdOutlineCoffeeMaker, MdOutlineMicrowave, MdOutlineHeatPump, MdOutlineGarage, MdOutlineLocalMovies } from 'react-icons/md';
import { TbWashMachine, TbFridge, TbToolsKitchen2 } from 'react-icons/tb';
import { LuAirVent, LuTrees } from 'react-icons/lu';
import { FaWifi, FaUmbrellaBeach, FaCity, FaShoppingCart } from 'react-icons/fa';
import { LiaDoorOpenSolid } from 'react-icons/lia';
import { GrSatellite } from 'react-icons/gr';
import { GoPeople } from 'react-icons/go';
import { PiOvenLight, PiPicnicTable } from 'react-icons/pi';
import { GiToaster, GiBathtub, GiResize, GiFireplace } from 'react-icons/gi';
import { RiParkingBoxLine } from 'react-icons/ri';

const Row = ({ icon: Icon, children, on = true }) => (
  <li className={`flex items-center gap-4 py-3.5 ${on ? 'text-gray-900' : 'text-gray-400'}`}>
    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${on ? 'bg-brand-soft text-brand' : 'bg-gray-100 text-gray-400'}`}>
      <Icon size={24} aria-hidden />
    </span>
    <span className={`text-base md:text-lg ${on ? 'font-medium' : ''}`}>{children}</span>
  </li>
);

// Bloque calendario + boton de reserva en la columna lateral. Poner a true para volver a mostrarlo.
const SHOW_BOOKING_BLOCK = false;

const PropertyPage = () => {
  const t = useT('property');
  const locale = useLocale();
  const { houses, setCurrentHouse } = useHouses();
  const { id } = useParams();
  // Derive pendant le rendu (et non dans un effet) pour que le HTML genere
  // sur le serveur contienne deja le contenu de la fiche.
  const rawHouse = houses.find((house) => house._id === id);
  const h = localizeHouse(rawHouse, locale);

  useEffect(() => {
    if (rawHouse) setCurrentHouse(rawHouse);
  }, [rawHouse, setCurrentHouse]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  if (!h) return null;

  const lat = parseFloat(h.latitude);
  const lon = parseFloat(h.longitude);
  const hasMap = Number.isFinite(lat) && Number.isFinite(lon);

  const equipment = [
    ['plancha', MdOutlineIron, 'iron'],
    ['lavadora', TbWashMachine, 'washer'],
    ['acc', LuAirVent, 'ac'],
    ['frigorifico', TbFridge, 'fridge'],
    ['wifi', FaWifi, 'wifi'],
    ['bbq', MdOutlineOutdoorGrill, 'bbq'],
    ['cafetera', MdOutlineCoffeeMaker, 'coffee'],
    ['horno', PiOvenLight, 'oven'],
    ['microondas', MdOutlineMicrowave, 'microwave'],
    ['tostadora', GiToaster, 'toaster'],
    ['cinema', MdOutlineLocalMovies, 'cinema'],
  ].filter(([k]) => h[k]);

  const distances = [
    [h.disPlaya, t('page.beach'), FaUmbrellaBeach],
    [h.disCentro, t('page.center'), FaCity],
    [h.disSuper, t('page.supermarket'), FaShoppingCart],
  ].filter(([v]) => v);

  const quick = [
    [LiaDoorOpenSolid, h.habitaciones, t('bedrooms', { count: '' }).trim()],
    [GoPeople, h.huespedes, t('guests', { count: '' }).trim()],
    [GiResize, h.mts2, t('area', { value: '' }).trim()],
    [GiBathtub, h.toilet, t('bathrooms', { count: '' }).trim()],
  ];

  return (
    <div className='w-full max-w-7xl mx-auto px-4 py-6 md:py-10 pb-24 lg:pb-10'>
      <header className='mb-6 md:mb-8 text-center lg:text-left'>
        <h1 className='font-cinzel text-2xl md:text-4xl font-semibold text-brand'>{h.title}</h1>
        {h.shortDescription && (
          <p className='mt-2 text-base md:text-lg font-serif text-gray-600'>{h.shortDescription}</p>
        )}
      </header>

      <div className='grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-10 items-start'>
        {/* ---------- Columna principal ---------- */}
        <div className='min-w-0'>
          <PropertyImages house={h} />

          <ul className='mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:hidden'>
            {quick.map(([Icon, v, label], i) => (
              <li key={i} className='flex items-center gap-2 rounded-xl bg-brand-soft px-3 py-2 text-brand'>
                <Icon size={22} aria-hidden />
                <span className='text-sm font-semibold'>{v} <span className='font-normal text-gray-600'>{label}</span></span>
              </li>
            ))}
          </ul>

          <section className='mt-8'>
            <h2 className='font-cinzel text-xl md:text-2xl font-semibold text-brand mb-3'>{t('description')}</h2>
            <p className='whitespace-pre-line text-base md:text-lg leading-relaxed text-gray-700 font-serif'>
              {h.description}
            </p>
          </section>

          {equipment.length > 0 && (
            <section className='mt-10'>
              <h2 className='font-cinzel text-xl md:text-2xl font-semibold text-brand mb-4'>{t('page.amenities')}</h2>
              <ul className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3'>
                {equipment.map(([k, Icon, key]) => (
                  <li key={k} className='flex flex-col items-center gap-2 rounded-2xl border border-gray-100 bg-white p-4 text-center shadow-sm'>
                    <Icon size={30} className='text-brand' aria-hidden />
                    <span className='text-sm text-gray-700'>{t(`equip.${key}`)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {distances.length > 0 && (
            <section className='mt-10'>
              <h2 className='font-cinzel text-xl md:text-2xl font-semibold text-brand mb-4'>{t('page.distances')}</h2>
              <ul className='grid overflow-hidden rounded-2xl bg-white shadow-lg ring-1 ring-black/5 sm:grid-flow-col sm:auto-cols-fr divide-y divide-gray-100 sm:divide-y-0 sm:divide-x'>
                {distances.map(([value, label, Icon]) => (
                  <li key={label} className='flex items-center gap-4 p-5 sm:flex-col sm:text-center'>
                    <span className='grid h-14 w-14 shrink-0 place-items-center rounded-full bg-brand-soft text-brand'>
                      <Icon size={26} aria-hidden />
                    </span>
                    <div className='min-w-0'>
                      <p className='text-2xl font-bold uppercase leading-tight text-brand break-words'>{value}</p>
                      <p className='mt-1 text-sm text-gray-600'>{label}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className='mt-10'>
            <h2 className='font-cinzel text-xl md:text-2xl font-semibold text-brand mb-2'>{t('pricePerSeason')}</h2>
            <Seasson
              priceLow={h.priceLow}
              priceMedium={h.priceMedium}
              priceHigh={h.priceHigh}
              priceMonth={h.priceMonth}
            />
          </section>

          {hasMap && (
            <section className='mt-10'>
              <h2 className='font-cinzel text-xl md:text-2xl font-semibold text-brand mb-3'>{t('location')}</h2>
              <iframe
                title={t('mapTitle', { title: h.title })}
                loading='lazy'
                className='w-full h-80 rounded-2xl border border-gray-200 shadow-sm'
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${lon - 0.01}%2C${lat - 0.006}%2C${lon + 0.01}%2C${lat + 0.006}&layer=mapnik&marker=${lat}%2C${lon}`}
              />
              <a
                className='inline-block mt-2 text-sm text-brand underline'
                target='_blank'
                rel='noopener noreferrer'
                href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=15/${lat}/${lon}`}>
                {t('openMap')}
              </a>
            </section>
          )}
        </div>

        {/* ---------- Columna lateral (fija en escritorio) ---------- */}
        <aside className='space-y-6'>
          <section id='contacto' className='scroll-mt-24 rounded-2xl border border-gray-100 bg-white p-5 shadow-lg'>
            <h2 className='font-cinzel text-lg md:text-xl font-semibold text-brand'>{t('page.contactTitle')}</h2>
            <p className='mb-4 mt-1 text-sm text-gray-600'>{t('page.contactIntro')}</p>
            <ContactForm compact idPrefix='property' house={h} defaultMessage={t('page.contactPrefill', { title: h.title })} />
          </section>
          {SHOW_BOOKING_BLOCK && (
            <div id='reserva' className='scroll-mt-24 rounded-2xl border border-gray-100 bg-white p-3 shadow-lg'>
              <CalendarSearch villa={h} />
            </div>
          )}

          <div className='hidden lg:block rounded-2xl border border-gray-100 bg-white px-5 py-3 shadow-lg'>
            <ul className='divide-y divide-gray-100'>
              <Row icon={GiResize}>{t('area', { value: h.mts2 })}</Row>
              <Row icon={GiBathtub}>{t('bathrooms', { count: h.toilet })}</Row>
              <Row icon={LiaDoorOpenSolid}>
                {t('bedrooms', { count: h.habitaciones })}
                <span className='block text-sm font-normal text-gray-500'>{t('guests', { count: h.huespedes })}</span>
              </Row>
              {h.cocina && <Row icon={TbToolsKitchen2}>{t('kitchen')}</Row>}
              <Row icon={MdOutlinePool} on={!!h.picina}>{h.picina ? t('pool') : t('noPool')}</Row>
              <Row icon={RiParkingBoxLine} on={!!h.parking}>{h.parking ? t('parking') : t('noParking')}</Row>
              {h.garage && <Row icon={MdOutlineGarage}>{t('garage')}</Row>}
              <Row icon={LuTrees} on={!!h.jardin}>{h.jardin ? t('garden') : t('noGarden')}</Row>
              {h.terraza && <Row icon={PiPicnicTable}>{t('terrace')}</Row>}
              <Row icon={GrSatellite} on={!!h.tvSatelite}>{h.tvSatelite ? t('satTv') : t('noSatTv')}</Row>
              <Row icon={MdOutlinePets} on={!!h.mascotas}>{h.mascotas ? t('pets') : t('noPets')}</Row>
              {h.chimenea && <Row icon={GiFireplace}>{t('chimney')}</Row>}
              {h.calefaccion && <Row icon={MdOutlineHeatPump}>{t('heating')}</Row>}
            </ul>
          </div>
          <div className='hidden lg:block'>
            <ServiciosExtra showStay={false} />
          </div>
        </aside>
      </div>

      {/* Móvil: lista completa de características + botón fijo de reserva */}
      <div className='lg:hidden mt-8 rounded-2xl border border-gray-100 bg-white px-4 py-2 shadow-md'>
        <ul className='divide-y divide-gray-100'>
          <Row icon={GiResize}>{t('area', { value: h.mts2 })}</Row>
          <Row icon={GiBathtub}>{t('bathrooms', { count: h.toilet })}</Row>
          <Row icon={LiaDoorOpenSolid}>{t('bedrooms', { count: h.habitaciones })} · {t('guests', { count: h.huespedes })}</Row>
          {h.cocina && <Row icon={TbToolsKitchen2}>{t('kitchen')}</Row>}
          <Row icon={MdOutlinePool} on={!!h.picina}>{h.picina ? t('pool') : t('noPool')}</Row>
          <Row icon={RiParkingBoxLine} on={!!h.parking}>{h.parking ? t('parking') : t('noParking')}</Row>
          {h.garage && <Row icon={MdOutlineGarage}>{t('garage')}</Row>}
          <Row icon={LuTrees} on={!!h.jardin}>{h.jardin ? t('garden') : t('noGarden')}</Row>
          {h.terraza && <Row icon={PiPicnicTable}>{t('terrace')}</Row>}
          <Row icon={GrSatellite} on={!!h.tvSatelite}>{h.tvSatelite ? t('satTv') : t('noSatTv')}</Row>
          <Row icon={MdOutlinePets} on={!!h.mascotas}>{h.mascotas ? t('pets') : t('noPets')}</Row>
          {h.chimenea && <Row icon={GiFireplace}>{t('chimney')}</Row>}
          {h.calefaccion && <Row icon={MdOutlineHeatPump}>{t('heating')}</Row>}
        </ul>
      </div>
      <div className='lg:hidden mt-6'>
        <ServiciosExtra showStay={false} />
      </div>
      <a
        href={SHOW_BOOKING_BLOCK ? '#reserva' : '#contacto'}
        className='lg:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-40 rounded-full bg-brand px-8 py-3 text-sm font-semibold text-white shadow-xl'>
        {t('page.reserve')}
      </a>
    </div>
  );
};

export default PropertyPage;
