'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { useHouses } from '../../context/houses-context';
import { useT } from '@/i18n/client';

/**
 * Bloque "Vaciar calendario" + ventana de confirmacion.
 * Se usa en la edicion y en el detalle de la propiedad. No borra reservas: solo `busyDays`.
 */
const ClearBusyDays = ({ house, compact = false }) => {
  const t = useT('admin');
  const { clearBusyDays } = useHouses();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const count = house?.busyDays?.length || 0;

  const confirm = async () => {
    setBusy(true);
    try {
      await clearBusyDays(house._id);
      toast.success(t('cb.ok'));
      setOpen(false);
    } catch (error) {
      toast.error(error?.response?.data?.message || t('cb.error'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className={`a-danger${compact ? ' compact' : ''}`}>
        <div className='txt'>
          <b>{t('cb.title')}</b>
          <span>
            {count ? (count === 1 ? t('cb.countOne') : t('cb.count', { count })) : t('cb.empty')}
          </span>
        </div>
        <button type='button' className='a-btn d' disabled={!count} onClick={() => setOpen(true)}>
          {compact ? t('cb.buttonShort') : t('cb.button')}
        </button>
      </div>

      {open && (
        <div role='dialog' aria-modal='true' aria-labelledby='clear-busy-title' className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4'>
          <div className='w-full max-w-md rounded-lg bg-white p-6 shadow-xl'>
            <h3 id='clear-busy-title' className='text-lg font-semibold text-gray-900'>{t('cb.modalTitle')}</h3>
            <p className='mt-2 text-sm text-gray-600'>
              {t('cb.modalText', { count, title: house?.title })}
            </p>
            <div className='mt-5 flex justify-end gap-3'>
              <button type='button' onClick={() => setOpen(false)} disabled={busy} className='a-btn'>{t('common.cancel')}</button>
              <button type='button' onClick={confirm} disabled={busy} className='a-btn p' style={{ background: '#d64545', borderColor: '#d64545' }}>
                {busy ? t('cb.clearing') : t('cb.confirm')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ClearBusyDays;
