'use client';

import { useEffect, useState } from 'react';
import { useParams } from '@/lib/router';
import { useUser } from '../../context/user-context';
import { useNavigate } from '@/lib/router';
import { toast } from 'sonner';
import { useT } from '@/i18n/client';
import { useFmt } from './adminUi';

const UserDetail = () => {
  const t = useT('admin');
  const f = useFmt();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { id } = useParams();
  const { getCurrentClient, currentClient, editCurrentUser } = useUser();
  console.log(currentClient);
  useEffect(() => {
    getCurrentClient(id);
  }, [id]);
  const handleUserAdmin = async () => {
    setLoading(true);
    const userData = { ...currentClient, isAdmin: !currentClient.isAdmin };
    console.log(userData);
    try {
      const response = await editCurrentUser(userData);
      console.log(response);
      if (response.status === 200) {
        setLoading(false);
        getCurrentClient(id);
        navigate('/admin-panel/guests');
        toast.success(t('ud.toast.ok'));
      }
    } catch (error) {
      toast.error(t('ud.toast.err'));
      setLoading(false);
    }
  };
  return (
    <div className='flex flex-col items-center justify-center gap-2 w-full'>
      {currentClient && (
        <>
          <div className='md:w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8'>
            <div className='bg-white shadow overflow-hidden sm:rounded-lg my-6'>
              <div className='px-4 py-5 sm:px-6'>
                <h3 className='text-lg leading-6 font-medium text-gray-900'>
                  {t('ud.title')}
                </h3>
                <p className='mt-1 max-w-2xl text-sm text-gray-500'>
                  {t('ud.sub')}
                </p>
              </div>
              <div className='border-t border-gray-200'>
                <dl>
                  <div className='bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6'>
                    <dt className='text-sm font-medium text-gray-500'>
                      {t('ud.fullName')}
                    </dt>
                    <dd className='mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2'>
                      {currentClient.name} {currentClient.surname}
                    </dd>
                  </div>
                  <div className='bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6'>
                    <dt className='text-sm font-medium text-gray-500'>{t('rd.email')}</dt>
                    <dd className='mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2'>
                      {currentClient.email}
                    </dd>
                  </div>
                  <div className='bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6'>
                    <dt className='text-sm font-medium text-gray-500'>
                      {t('rd.phone')}
                    </dt>
                    <dd className='mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2'>
                      {currentClient.phone}
                    </dd>
                  </div>
                  <div className='bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6 items-center'>
                    <dt className='text-sm font-medium text-gray-500'>
                      {t('ud.admin')}
                    </dt>
                    <dd className='mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2 flex items-center gap-8'>
                      <p> {currentClient.isAdmin ? t('common.yes') : t('common.no')}</p>
                      <button
                        onClick={handleUserAdmin}
                        disabled={loading}
                        className='bg-[#0e2235] text-white 
            py-1 px-3 flex items-center gap-3 rounded-md w-full md:w-fit self-end text-md'>
                        {currentClient.isAdmin ? t('ud.removeAdmin') : t('ud.makeAdmin')}
                      </button>
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className='bg-white shadow overflow-hidden sm:rounded-lg'>
              <div className='px-4 py-5 sm:px-6'>
                <h3 className='text-lg leading-6 font-medium text-gray-900'>
                  {currentClient.reservasId.length === 0
                    ? t('ud.noBookings')
                    : t('ud.bookings')}
                </h3>
              </div>
              <div className='border-t border-gray-200'>
                {currentClient.reservasId.map((reserva, index) => (
                  <div
                    key={index}
                    className='bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6'>
                    <dt className='text-sm font-medium text-gray-500'>
                      {t('ud.bookingId')}
                    </dt>
                    <dd className='mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2'>
                      {reserva._id}
                    </dd>
                    <dt className='text-sm font-medium text-gray-500'>
                      {t('rd.checkIn')}
                    </dt>
                    <dd className='mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2'>
                      {f.date(reserva.checkIn)}
                    </dd>
                    <dt className='text-sm font-medium text-gray-500'>
                      {t('rd.checkOut')}
                    </dt>
                    <dd className='mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2'>
                      {f.date(reserva.checkOut)}
                    </dd>
                    <dt className='text-sm font-medium text-gray-500'>
                      {reserva.pagado ? t('ud.paidTotal') : t('ud.pendingPay')}
                    </dt>
                    <dd className='mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2'>
                      {f.money(reserva.totalPrice)}
                    </dd>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default UserDetail;
