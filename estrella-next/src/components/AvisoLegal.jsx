'use client';

import React from 'react';
import { useModal } from '../hooks/use-modal-store';
import { useLazyT } from '@/i18n/client';
import { Modal } from './Modal';
import { useLegalHtml } from './useLegalHtml';

const PrivacyPolicyModal = () => {
  const { isOpen, onClose, type } = useModal();
  const isModalOpen = isOpen && type === 'aviso-legal';
  const t = useLazyT('legal', isModalOpen);
  // Texto personalizado desde el panel (Ajustes). Vacio => texto original del diccionario.
  const custom = useLegalHtml('privacy', isModalOpen);

  return (
    <Modal
      isOpen={isModalOpen}
      onClose={onClose}>
      {t && (
        <div className='max-w-4xl mx-auto p-6 bg-white shadow-lg rounded'>
          <h1 className='text-lg md:text-2xl font-semibold mb-4'>
            {t('privacy.title')}
          </h1>
          {!custom.ready && <div className='h-40 animate-pulse rounded bg-gray-100' aria-hidden='true' />}
          {custom.ready && custom.html && (
            <div className='legal-rich' dangerouslySetInnerHTML={{ __html: custom.html }} />
          )}
          {custom.ready && !custom.html && (
            <>
            <p className='mb-4 text-sm md:text-lg'>{t('privacy.intro1')}</p>
            <p className='mb-4 text-sm md:text-lg'>
              {t('privacy.intro2Before')}{' '}
              <a
                href='https://www.estrellaservice.com'
                className='text-blue-500 hover:underline  text-sm md:text-lg'>
                {t('privacy.intro2Link')}
              </a>{' '}
              {t('privacy.intro2After')}
            </p>

            <h2 className='text-xl font-semibold mt-6 mb-4'>
              {t('privacy.collect.title')}
            </h2>
            <p className='mb-4  text-sm md:text-lg'>{t('privacy.collect.lead')}</p>
            <ol className='list-decimal pl-8 mb-4  text-sm md:text-lg'>
              {t.raw('privacy.collect.items').map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>

            <h3 className='text-lg font-semibold mt-4 mb-2'>
              {t('privacy.cookies.title')}
            </h3>
            <p className='mb-4  text-sm md:text-lg'>{t('privacy.cookies.text')}</p>

            <h2 className='text-xl font-semibold mt-6 mb-4'>
              {t('privacy.use.title')}
            </h2>
            <p className='mb-4 text-sm md:text-lg'>{t('privacy.use.lead')}</p>
            <ul className='list-disc pl-8 mb-4 text-sm md:text-lg'>
              {t.raw('privacy.use.items').map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>

            {['share', 'store', 'retention', 'changes', 'questions'].map((key) => (
              <React.Fragment key={key}>
                <h2 className='text-xl font-semibold mt-6 mb-4'>
                  {t(`privacy.${key}.title`)}
                </h2>
                <p className='mb-4 text-sm md:text-lg'>{t(`privacy.${key}.text`)}</p>
              </React.Fragment>
            ))}
            </>
          )}
        </div>
      )}
    </Modal>
  );
};

export default PrivacyPolicyModal;
