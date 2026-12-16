'use client';

import { useForm } from 'react-hook-form';

import { useNavigate } from '@/lib/router';
import { useT } from '@/i18n/client';
import { useEffect, useState } from 'react';
import { useUser } from '../context/user-context';
import { IoEyeOffOutline, IoEyeOutline } from 'react-icons/io5';
import { Modal } from '../components/Modal';
import { useModal } from '../hooks/use-modal-store';

const LoginModal = () => {
  const t = useT('auth');
  const [isEye, setIsEye] = useState(false);
  const { isOpen, onClose, type, onOpen } = useModal();
  const isModalOpen = isOpen && type === 'login-form';

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();
  const { logIn, errors: formsErrors, isAuthenticated } = useUser();
  const navigate = useNavigate();

  const onSubmitLogin = handleSubmit((data) => {
    logIn(data);
    reset();
    onClose();
  });

  useEffect(() => {
    if (isAuthenticated) navigate('/');
  }, [isAuthenticated]);

  return (
    <Modal
      isOpen={isModalOpen}
      onClose={onClose}>
      <div className='flex min-h-full flex-1 flex-col justify-center px-6 py-3 lg:px-8'>
        <div className='sm:mx-auto sm:w-full sm:max-w-sm'>
          {formsErrors &&
            formsErrors.map((error, i) => (
              <div
                className='bg-red-500 p-2 rounded-md text-white w-200 m-2'
                key={i}>
                {error}
              </div>
            ))}
          <h2 className='mt-4 text-center text-2xl font-bold leading-9 tracking-tight text-gray-900'>
            {t('login.title')}
          </h2>
        </div>

        <div className='mt-4 sm:mx-auto sm:w-full sm:max-w-sm'>
          <form
            className='space-y-6'
            onSubmit={onSubmitLogin}>
            <div>
              <label
                htmlFor='email'
                className='block text-sm font-medium leading-6 text-gray-900'>
                {t('common.email')}
              </label>
              <div className='mt-2'>
                <input
                  {...register('email', { required: true })}
                  id='email'
                  name='email'
                  type='email'
                  autoComplete='email'
                  required
                  className='block w-full rounded-md border-0 
                  py-1.5 text-gray-900 shadow-sm ring-1 
                  ring-inset ring-gray-300
                   placeholder:text-gray-400 
                   focus:ring-2 focus:ring-inset
                    focus:ring-indigo-600 sm:text-sm sm:leading-6 p-2'
                />
              </div>
              {errors.email && (
                <span className='text-red-500'>{t('common.fieldRequired')}</span>
              )}
            </div>

            <div>
              <div className='flex items-center justify-between w-full'>
                <label
                  htmlFor='password'
                  className='block text-sm font-medium leading-6 text-gray-900'>
                  {t('common.password')}
                </label>
                <div
                  className='text-sm text-indigo-500 underline'
                  onClick={() => onOpen('reset-password-form')}>
                  {t('login.forgot')}
                </div>
                <div className='text-sm'></div>
              </div>
              <div className='mt-2 relative'>
                <input
                  {...register('password', { required: true })}
                  id='password'
                  name='password'
                  type={isEye ? 'text' : 'password'}
                  autoComplete='current-password'
                  required
                  className='block w-full rounded-md 
                  border-0 py-1.5 text-gray-900 
                  shadow-sm ring-1 ring-inset
                   ring-gray-300
                    placeholder:text-gray-400 focus:ring-2 focus:ring-inset
                     focus:ring-indigo-600 sm:text-sm sm:leading-6 p-2'
                />
                <span
                  className=' absolute right-5 top-2.5 cursor-pointer'
                  onClick={() => setIsEye(!isEye)}>
                  {' '}
                  {!isEye ? (
                    <IoEyeOffOutline size={18} />
                  ) : (
                    <IoEyeOutline size={18} />
                  )}
                </span>
              </div>
              {errors.password && (
                <span className='text-red-500'>{t('login.passwordRequired')}</span>
              )}
            </div>

            <div>
              <button
                type='submit'
                className='flex w-full justify-center rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold 
                leading-6 text-white shadow-sm
                 hover:bg-indigo-500 
                 focus-visible:outline 
                 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600'>
                {t('login.submit')}
              </button>
              <div className='flex gap-2 mt-2 text-center text-black md:text-md text-sm'>
                <p>{t('login.noAccount')}</p>
                <button
                  onClick={() => onOpen('register-form')}
                  className='text-indigo-600 border-indigo-600 border-opacity-100 md:text-md text-sm'>
                  {t('login.register')}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </Modal>
  );
};

export default LoginModal;
