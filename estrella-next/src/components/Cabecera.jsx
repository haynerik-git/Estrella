'use client';

import { useT } from '@/i18n/client';

const Cabecera = ({ description, image }) => {
  const t = useT('places');
  return (
    <article className=' col-span-12  border-2 border-gray-500 rounded-md p-2'>
      <img
        className='w-[350px] h-[250px] rounded-md mr-1 float-left p-2'
        src={image}
        alt={t('imageAlt')}
      />{' '}
      <p className=' text-xl  text-gray-500'>{description}</p>
    </article>
  );
};

export default Cabecera;
