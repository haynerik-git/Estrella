'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { IoChevronBack, IoChevronForward, IoClose, IoExpand } from 'react-icons/io5';
import { useT } from '@/i18n/client';

// Slider de fotos: imagen grande + miniaturas + pantalla completa.
// Flechas, deslizar con el dedo, teclado (← → Esc). Sin librerías externas.
// La primera foto va en el HTML del servidor (SEO / carga rápida); el resto, lazy.
const PropertyImages = ({ house }) => {
  const t = useT('property');
  const images = house?.images || [];
  const total = images.length;
  const [index, setIndex] = useState(0);
  const [full, setFull] = useState(false);
  const touch = useRef(null);
  const thumbs = useRef(null);

  const go = useCallback(
    (d) => setIndex((i) => (total ? (i + d + total) % total : 0)),
    [total]
  );

  useEffect(() => setIndex(0), [house?._id]);

  useEffect(() => {
    if (!full) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setFull(false);
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [full, go]);

  useEffect(() => {
    const el = thumbs.current?.children[index];
    el?.scrollIntoView?.({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [index]);

  if (!total) return null;

  const alt = (n) => t('images.alt', { title: house?.title, number: n });
  const onTouchStart = (e) => (touch.current = e.touches[0].clientX);
  const onTouchEnd = (e) => {
    if (touch.current == null) return;
    const dx = e.changedTouches[0].clientX - touch.current;
    touch.current = null;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
  };

  const arrow =
    'absolute top-1/2 -translate-y-1/2 z-10 grid place-items-center h-10 w-10 md:h-12 md:w-12 rounded-full bg-white/85 text-brand shadow-md hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand transition';

  return (
    <div className='w-full max-w-5xl'>
      <div
        className='relative overflow-hidden rounded-2xl bg-gray-100 shadow-lg aspect-[4/3] md:aspect-[16/9] group'
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}>
        <div
          className='flex h-full transition-transform duration-500 ease-out'
          style={{ transform: `translateX(-${index * 100}%)` }}>
          {images.map((src, i) => (
            <button
              type='button'
              key={src + i}
              onClick={() => setFull(true)}
              aria-label={t('slider.open')}
              aria-hidden={i !== index}
              tabIndex={i === index ? 0 : -1}
              className='relative h-full w-full shrink-0 cursor-zoom-in'>
              <img
                src={src}
                alt={alt(i + 1)}
                loading={i === 0 ? 'eager' : 'lazy'}
                draggable={false}
                className='h-full w-full object-cover'
              />
            </button>
          ))}
        </div>
        {total > 1 && (
          <>
            <button type='button' aria-label={t('slider.prev')} onClick={() => go(-1)} className={`${arrow} left-3`}>
              <IoChevronBack size={24} />
            </button>
            <button type='button' aria-label={t('slider.next')} onClick={() => go(1)} className={`${arrow} right-3`}>
              <IoChevronForward size={24} />
            </button>
          </>
        )}
        <div className='absolute bottom-3 right-3 flex items-center gap-2 rounded-full bg-black/60 px-3 py-1 text-xs text-white backdrop-blur'>
          <IoExpand aria-hidden /> {t('slider.counter', { current: index + 1, total })}
        </div>
      </div>

      {total > 1 && (
        <div ref={thumbs} className='mt-3 flex gap-2 overflow-x-auto pb-1 hide-scrollbar'>
          {images.map((src, i) => (
            <button
              type='button'
              key={src + i}
              onClick={() => setIndex(i)}
              aria-label={t('slider.goTo', { n: i + 1 })}
              aria-current={i === index}
              className={`h-16 w-24 md:h-20 md:w-28 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                i === index ? 'border-brand opacity-100' : 'border-transparent opacity-60 hover:opacity-100'
              }`}>
              <img src={src} alt='' loading='lazy' className='h-full w-full object-cover' />
            </button>
          ))}
        </div>
      )}

      {full && (
        <div
          role='dialog'
          aria-modal='true'
          className='fixed inset-0 z-[100] flex items-center justify-center bg-black/95'
          onClick={() => setFull(false)}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}>
          <button
            type='button'
            aria-label={t('slider.close')}
            onClick={() => setFull(false)}
            className='absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-white hover:bg-white/30'>
            <IoClose size={26} />
          </button>
          <p className='absolute left-4 top-5 text-sm text-white/80'>
            {t('slider.counter', { current: index + 1, total })}
          </p>
          {total > 1 && (
            <>
              <button
                type='button'
                aria-label={t('slider.prev')}
                onClick={(e) => (e.stopPropagation(), go(-1))}
                className='absolute left-3 z-10 grid h-12 w-12 place-items-center rounded-full bg-white/15 text-white hover:bg-white/30'>
                <IoChevronBack size={28} />
              </button>
              <button
                type='button'
                aria-label={t('slider.next')}
                onClick={(e) => (e.stopPropagation(), go(1))}
                className='absolute right-3 z-10 grid h-12 w-12 place-items-center rounded-full bg-white/15 text-white hover:bg-white/30'>
                <IoChevronForward size={28} />
              </button>
            </>
          )}
          <img
            src={images[index]}
            alt={alt(index + 1)}
            onClick={(e) => e.stopPropagation()}
            className='max-h-[90vh] max-w-[94vw] object-contain'
          />
        </div>
      )}
    </div>
  );
};

export default PropertyImages;
