'use client';

import { Link } from '@/lib/router';
import { useT } from '@/i18n/client';

export default function NotFound() {
  const t = useT('common');
  return (
    <div className='w-full flex flex-col items-center justify-center gap-4 py-24 px-6 text-center'>
      <meta
        name='robots'
        content='noindex, follow'
      />
      <h1 className='font-cinzel text-3xl'>{t('notFound.title')}</h1>
      <p className='font-serif text-lg text-gray-700'>{t('notFound.text')}</p>
      <Link
        to='/'
        className='bg-brand text-white font-bold py-2 px-4 rounded text-sm'>
        {t('notFound.back')}
      </Link>
    </div>
  );
}
