'use client';

import { useState } from 'react';
import HouseCard from './HouseCard';
import { FaArrowAltCircleRight, FaArrowAltCircleLeft } from 'react-icons/fa';
import { Link, useLocation } from '@/lib/router';
import { useT, useLocale } from '@/i18n/client';
import { sortHouses } from '@/lib/house-cards';
import { useFilterTransition } from '@/lib/useFilterTransition';
import { useBrand } from './SiteSettingsProvider';
import { AccentBar } from './HomeSections';

// Clases fijas (Tailwind no detecta nombres de clase construidos dinamicamente)
const GRID_COLS = {
  2: 'md:grid-cols-2',
  3: 'md:grid-cols-2 lg:grid-cols-3',
  4: 'md:grid-cols-2 lg:grid-cols-4',
};

// El modelo horizontal necesita tarjetas anchas: como mucho 2 columnas
const GRID_COLS_ROW = 'md:grid-cols-1 xl:grid-cols-2';

const HouseList = ({ houses, perPage = 8, columns = 4 }) => {
  const t = useT('home');
  const locale = useLocale();
  const brand = useBrand();
  // Si la marca define un numero de columnas, manda sobre el de cada pagina
  const cols = brand.theme.gridCols || columns;
  const [currentPage, setCurrentPage] = useState(1);
  const sorted = sortHouses(houses, brand.cards.sort, locale);
  const gridCls = brand.cards.model === 'row' ? GRID_COLS_ROW : (GRID_COLS[cols] ?? GRID_COLS[4]);
  const housesPerPage = perPage;
  const location = useLocation();
  const Heading = location.pathname === '/all-properties' ? 'h1' : 'h2';

  // Calcular el número total de páginas
  const totalPages = Math.ceil(sorted.length / housesPerPage);

  // Si un filtro reduce las paginas, la actual se ajusta (antes podia quedar una pagina vacia)
  const page = Math.min(currentPage, Math.max(totalPages, 1));

  // Calcular las casas a mostrar en la página actual
  const indexOfLastHouse = page * housesPerPage;
  const indexOfFirstHouse = indexOfLastHouse - housesPerPage;
  const target = sorted.slice(indexOfFirstHouse, indexOfLastHouse);
  // Los filtros animan la lista (salen, se reorganizan, entran); paginar es inmediato
  const { list: currentHouses, gridRef, nodeRef, noEnter } = useFilterTransition(target, `${page}|${brand.cards.sort}`);

  // Manejar la navegación de página
  const handlePrevPage = () => {
    setCurrentPage(Math.max(page - 1, 1));
  };

  const handleNextPage = () => {
    setCurrentPage(Math.min(page + 1, totalPages));
  };

  return (
    <div className='container mx-auto w-full px-4'>
      <div className='m-4'>
        <Heading className='text-3xl md:text-4xl font-cinzel font-semibold text-brand'>{t('list.title')}</Heading>
        <AccentBar className='mt-2' />
        <p className='mt-3 text-base md:text-lg font-serif text-gray-600 mb-4'>
          {t('list.subtitle')}
        </p>
        {location.pathname !== '/all-properties' && (
          <Link
            to='/all-properties'
            className='inline-block bg-brand hover:bg-brand-dark text-white font-semibold py-2.5 px-5 rounded-full text-xs tracking-wide shadow-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'>
            {t('list.viewAll')}
          </Link>
        )}
      </div>
      <div
        ref={gridRef}
        className={`w-full grid grid-cols-1 ${gridCls} auto-rows-fr content-start mb-6 gap-5 px-4`}>
        {currentHouses.map((house) => (
          <div
            key={house._id}
            ref={nodeRef(house._id)}
            className={`h-full ${noEnter(house._id) ? 'no-enter' : ''}`}>
            <HouseCard house={house} />
          </div>
        ))}
        {currentHouses.length === 0 && (
          <p className='fade-up col-span-full rounded-2xl border border-dashed border-gray-300 bg-white py-12 px-4 text-center text-gray-500' role='status'>
            {t('list.empty')}
          </p>
        )}
      </div>
      {totalPages !== 1 && (
        <div className='flex justify-end items-center mt-4'>
          <button
            className=' hover:cursor-pointer text-black font-bold py-2 px-4 rounded-full'
            onClick={handlePrevPage}
            disabled={page === 1}>
            <FaArrowAltCircleLeft />
          </button>
          <span>
            {t('list.pageOf', { current: page, total: totalPages })}
          </span>
          <button
            className=' hover:cursor-pointer text-black font-bold py-2 px-4 rounded-full'
            onClick={handleNextPage}
            disabled={page === totalPages}>
            <FaArrowAltCircleRight />
          </button>
        </div>
      )}
    </div>
  );
};

export default HouseList;
