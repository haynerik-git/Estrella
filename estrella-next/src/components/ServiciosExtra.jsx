'use client';

import { useT } from '@/i18n/client';
import { FaBed, FaBaby, FaDog, FaBolt, FaFire, FaShower, FaCalendarAlt, FaInfoCircle, FaMoon } from 'react-icons/fa';
import { TbBed } from 'react-icons/tb';

const Card = ({ title, children }) => (
  <section className='overflow-hidden rounded-2xl bg-white shadow-lg ring-1 ring-black/5'>
    <h2 className='bg-brand px-5 py-3.5 font-cinzel text-lg font-semibold text-white'>{title}</h2>
    <div className='px-5 py-4'>{children}</div>
  </section>
);

const Group = ({ children }) => (
  <p className='mb-1 mt-1 text-xs font-semibold uppercase tracking-wider text-gray-500'>{children}</p>
);

// Fila: icono + etiqueta a la izquierda, valor destacado a la derecha (siempre en una linea, alineado)
const Item = ({ icon: Icon, label, value }) => (
  <li className='flex flex-nowrap items-center gap-3 py-3'>
    <span className='flex shrink-0 items-center gap-3 text-gray-800'>
      <span className='grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand'>
        <Icon size={16} aria-hidden />
      </span>
      <span className='font-medium'>{String(label).replace(/:\s*$/, '')}</span>
    </span>
    {/* Valor a la derecha: una sola linea; si no cabe se corta con "..." (texto completo al pasar el raton) */}
    <span
      title={value}
      className='ml-auto min-w-0 truncate whitespace-nowrap rounded-full bg-brand-soft px-3 py-1 text-right text-sm font-semibold text-brand'>
      {value}
    </span>
  </li>
);

// showStay=false: solo el bloque de servicios extra (ficha de propiedad). Por defecto muestra los dos (pagina About).
const ServiciosExtra = ({ showStay = true }) => {
  const t = useT('services');
  const seasons = [
    ['low', 'bg-season-low'],
    ['medium', 'bg-brand'],
    ['high', 'bg-brand-dark'],
  ];
  const extras = [
    [FaBed, 'foldingBed'],
    [FaBaby, 'cot'],
    [TbBed, 'sheets'],
    [FaShower, 'towels'],
    [FaDog, 'pet'],
    [FaBolt, 'electricity'],
  ];
  const butane = [
    [FaFire, 'butaneCooking'],
    [FaFire, 'butaneHeating'],
  ];

  return (
    <div className='space-y-6'>
      {showStay && (
      <Card title={t('stay.title').replace(/:\s*$/, '')}>
        <Group>{t('stay.season').replace(/:\s*$/, '')}</Group>
        <ul className='divide-y divide-gray-100'>
          {seasons.map(([k, dot]) => (
            <li key={k} className='flex items-start gap-3 py-3'>
              <span className={`mt-1.5 h-3 w-3 shrink-0 rounded-full ${dot}`} aria-hidden />
              <div>
                <p className='font-semibold text-gray-900'>{t(`stay.${k}`).replace(/:\s*$/, '')}</p>
                <p className='text-sm text-gray-600'>{t(`stay.${k}Value`)}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className='mt-3 flex items-center gap-3 rounded-xl bg-brand px-4 py-3 text-white'>
          <FaMoon aria-hidden className='shrink-0 opacity-80' />
          <p className='font-semibold'>{t('stay.minStay')}</p>
        </div>
        <p className='mt-3 flex gap-2 text-sm leading-relaxed text-gray-600'>
          <FaInfoCircle aria-hidden className='mt-0.5 shrink-0 text-brand' />
          {t('stay.shortStay')}
        </p>
      </Card>
      )}

      <Card title={t('extras.title')}>
        <Group>{t('extras.supplements').replace(/:\s*$/, '')}</Group>
        <ul className='divide-y divide-gray-100'>
          {extras.map(([Icon, k]) => (
            <Item key={k} icon={Icon} label={t(`extras.${k}`)} value={t(`extras.${k}Value`)} />
          ))}
        </ul>
        <div className='mt-4 border-t border-gray-100 pt-3'>
          <Group>{t('extras.replacement').replace(/:\s*$/, '')}</Group>
          <ul className='divide-y divide-gray-100'>
            {butane.map(([Icon, k]) => (
              <Item key={k} icon={Icon} label={t(`extras.${k}`)} value={t(`extras.${k}Value`)} />
            ))}
          </ul>
        </div>
      </Card>
    </div>
  );
};

export default ServiciosExtra;
