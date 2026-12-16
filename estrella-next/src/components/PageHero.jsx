'use client';

// Cabecera de página (título + frase de apoyo) con el color de marca.
const PageHero = ({ title, children }) => (
  <div className='w-full bg-gradient-to-br from-brand to-brand-dark text-white'>
    <div className='mx-auto max-w-7xl px-4 py-10 md:py-14'>
      <h1 className='font-cinzel text-2xl md:text-4xl font-semibold leading-tight'>{title}</h1>
      {children && <div className='mt-3 max-w-3xl text-base md:text-lg text-white/85'>{children}</div>}
    </div>
  </div>
);

export default PageHero;
