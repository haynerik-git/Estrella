'use client';

import { useT } from '@/i18n/client';
import { brandStyleVars, heroOverlay } from '@/lib/brand';
import HouseCardView from '../HouseCardView';

const PV_HEIGHT = { compact: 104, standard: 138, tall: 172 };

// Vista previa en vivo: usa las mismas variables CSS y clases que el sitio real, aplicadas solo a este bloque.
// Villas de ejemplo si todavia no hay ninguna en la base de datos
const SAMPLES = [1, 2, 3, 4].map((n) => ({
  _id: `sample${n}`, title: `Villa ${n}`, shortDescription: 'Lorem ipsum dolor sit amet, consectetur.',
  habitaciones: 2 + n, huespedes: 4 + n, toilet: 2, mts2: 90 + n * 20, picina: n % 2 === 1, disPlaya: n === 2 ? '300 m' : '',
  priceLow: 80 + n * 15, priceMedium: 120 + n * 15, priceHigh: 180 + n * 15, images: [],
}));

export default function BrandPreview({ brand, locale, houses = [] }) {
  const t = useT('admin');
  const th0 = useT('home');
  const th = brand.theme;
  const model = brand.cards.model;
  const cols = model === 'row' ? 1 : Math.min(th.gridCols || 2, 2);
  const list = (houses.length ? houses : SAMPLES.map((h) => ({ ...h, images: [brand.hero.image, brand.hero.image] }))).slice(0, cols * (model === 'row' ? 2 : 1));
  const title = brand.hero.title[locale] || (brand.isCustomName ? brand.name : 'Holiday Villas & Apartments');
  const sub = brand.hero.title[locale] ? '' : brand.slogan[locale];
  return (
    <div className='a-bpv' style={brandStyleVars(th)} aria-label={t('brand.preview.title')}>
      <div className='bg-brand shadow-md flex items-center justify-between px-3 py-2'>
        <img src={brand.logoLight} alt={brand.name} className='h-7 w-auto' />
        <div className='flex gap-3 text-[10px] text-white/90'>
          <span>{t('brand.preview.nav1')}</span><span>{t('brand.preview.nav2')}</span>
        </div>
      </div>
      <div className='relative'>
        <img src={brand.hero.image} alt='' className='w-full object-cover' style={{ height: PV_HEIGHT[brand.hero.height] || 138 }} />
        <div className='absolute inset-0' style={{ backgroundImage: heroOverlay(brand.hero.overlay) }} />
        <div className='absolute inset-0 flex flex-col items-center justify-center px-3 text-center'>
          <div className='text-white font-script text-2xl leading-tight drop-shadow-lg'>{title}</div>
          {sub && <div className='text-white font-cinzel text-[11px] mt-0.5 drop-shadow-lg'>{sub}</div>}
          <div className='mt-2 bg-white/95 rounded-lg px-3 py-1 text-[10px] text-gray-500 shadow-md'>{t('brand.preview.search')}</div>
        </div>
      </div>
      <div className='p-3 bg-gray-50'>
        <div className='font-cinzel font-semibold text-brand text-base mb-2'>{t('brand.preview.heading')}</div>
        <div className='grid gap-2' style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {list.map((h) => <HouseCardView key={h._id} house={h} brand={brand} t={th0} locale={locale} preview />)}
        </div>
        <div className='mt-3 flex gap-2 items-center'>
          <span className='bg-brand text-white text-[11px] font-semibold px-3 py-1.5 rounded-lg shadow-md'>{t('brand.preview.button')}</span>
          <span className='text-brand-dark text-[11px] underline'>{t('brand.preview.link')}</span>
          <span className='bg-brand-soft text-brand-dark text-[10px] px-2 py-1 rounded-md'>{t('brand.preview.tag')}</span>
        </div>
      </div>
    </div>
  );
}
