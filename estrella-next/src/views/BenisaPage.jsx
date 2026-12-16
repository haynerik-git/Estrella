'use client';

import Article from '../components/Article';
import Cabecera from '../components/Cabecera';
import { cabeceraBenissa, queVerBenissa } from '../data/benissa';
const benissa = '/assets/benissa.png';
import { useEffect } from 'react';
import { useT } from '@/i18n/client';

const BenisaPage = () => {
  const t = useT('places');
  const items = t.raw('benissa.items');
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <section className=' w-full p-3 flex flex-col justify-center '>
      <header className='relative p-3'>
        {' '}
        <img
          className=' w-full h-auto rounded-md'
          src={benissa}
          alt=''
        />{' '}
        <h1 className='absolute top-6 left-6 text-2xl font-bold drop-shadow-2xl shadow-gray-300 font-sans '>
          <em>{t('benissa.h1')}</em>
        </h1>
      </header>
      <section className='md:grid md:grid-cols-12 rounded-md p-5 mb-2 gap-3 grid-flow-row flex flex-col '>
        <Cabecera
          description={t('benissa.header.description')}
          image={cabeceraBenissa.image}
        />

        {queVerBenissa.map((item, i) => (
          <Article
            key={i}
            title={items[i].title}
            description={items[i].description}
            image={item.image}
            link={item?.link}
            index={item.index}
          />
        ))}
      </section>
    </section>
  );
};

export default BenisaPage;
