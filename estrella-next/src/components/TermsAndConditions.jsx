'use client';

import React from 'react';
import { useModal } from '../hooks/use-modal-store';
import { useLazyT } from '@/i18n/client';
import { Modal } from './Modal';
import { useLegalHtml } from './useLegalHtml';

const TermsAndConditionsModal = () => {
  const { isOpen, onClose, type } = useModal();
  const isModalOpen = isOpen && type === 'terms-and-conditions';
  const t = useLazyT('legal', isModalOpen);
  const sections = t ? t.raw('terms.sections') : [];
  // Texto personalizado desde el panel (Ajustes). Vacio => texto original del diccionario.
  const custom = useLegalHtml('terms', isModalOpen);

  return (
    <Modal
      isOpen={isModalOpen}
      onClose={onClose}>
      {t && (
        <div className='max-w-4xl mx-auto p-6 bg-white shadow-lg rounded'>
          <h1 className='text-lg md:text-2xl font-semibold mb-4'>
            {t('terms.title')}
          </h1>

          {!custom.ready && <div className='h-40 animate-pulse rounded bg-gray-100' aria-hidden='true' />}
          {custom.ready && custom.html && (
            <div className='legal-rich' dangerouslySetInnerHTML={{ __html: custom.html }} />
          )}

          {custom.ready && !custom.html && sections.map((section) => (
            <React.Fragment key={section.title}>
              <h2 className='text-lg md:text-xl font-semibold mt-6 mb-2'>
                {section.title}
              </h2>
              {section.paragraphs.map((text, i) => (
                <p
                  key={i}
                  className='mb-4 text-sm md:text-lg'>
                  {text}
                </p>
              ))}
            </React.Fragment>
          ))}
        </div>
      )}
    </Modal>
  );
};

export default TermsAndConditionsModal;
