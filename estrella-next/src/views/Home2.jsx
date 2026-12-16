'use client';

import React, { useEffect, useState } from 'react';
import PropertySearchHero from '../components/PropertySearchHero';
import { useHouses } from '../context/houses-context';
import { useNavigate } from '@/lib/router';
import HouseCard from '../components/HouseCard';
import HouseList from '../components/HouseList';
import { WhySection, DestinationsSection, CtaBanner } from '../components/HomeSections';
import { useT, useLocale } from '@/i18n/client';
import { useBrand } from '../components/SiteSettingsProvider';
import { HERO_CLASS, heroOverlay } from '@/lib/brand';

const Home2 = () => {
  const t = useT('home');
  const brand = useBrand();
  const locale = useLocale();
  // Titulo de la portada: el propio (por idioma) > nombre de la marca > texto por defecto; el eslogan va debajo
  const customTitle = brand.hero.title[locale];
  const heroTitle = customTitle || (brand.isCustomName ? brand.name : t('hero.title'));
  const heroSubtitle = customTitle ? '' : brand.slogan[locale];
  const { houses } = useHouses();
  const [filteredHouses, setFilteredHouses] = useState(houses);

  const navigate = useNavigate();

  useEffect(() => {
    setFilteredHouses(houses);
  }, [houses]);
  return (
    <div className='w-full flex flex-col items-center'>
      <div className='w-full relative'>
        {/* El contenedor recorta el zoom lento de la foto sin afectar al buscador (sus desplegables sobresalen) */}
        <div className='overflow-hidden'>
          <img
            className={`hero-zoom w-full ${HERO_CLASS[brand.hero.height] || HERO_CLASS.standard} object-cover object-[center_45%]`}
            src={brand.hero.image}
            fetchPriority='high'
            alt={t('hero.alt')}
          />
        </div>
        <div className='absolute inset-0' style={{ backgroundImage: heroOverlay(brand.hero.overlay) }} aria-hidden />
        <div
          className='absolute top-1/2 md:top-[62%] left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10 
        flex flex-col items-center w-[80%]'>
          <h1 className='text-white text-3xl md:text-6xl font-script font-normal leading-tight z-10 text-center drop-shadow-lg mb-2 fade-up'>
            {heroTitle}
          </h1>
          {heroSubtitle && (
            <p className='text-white text-base md:text-xl font-cinzel tracking-wide text-center drop-shadow-lg mb-4 fade-up'>{heroSubtitle}</p>
          )}

          <PropertySearchHero
            filteredHouses={filteredHouses}
            setFilteredHouses={setFilteredHouses}
          />
        </div>
      </div>
      <div className='mb-6 w-full'>
        {filteredHouses && <HouseList houses={filteredHouses} perPage={brand.cards.perPage || 60} columns={3} />}
      </div>
      <WhySection />
      <DestinationsSection />
      <CtaBanner />
    </div>
  );
};

export default Home2;
