'use client';


import { Link } from '@/lib/router';
import { useNavigate } from '@/lib/router';
import { useUser } from '../context/user-context';
import { useState } from 'react';
import clsx from 'clsx';

import { useModal } from '../hooks/use-modal-store';
import UserButton from './UserButton';
import LanguageSwitcher from './LanguageSwitcher';
import { useT } from '@/i18n/client';
import { useBrand } from './SiteSettingsProvider';

const Navbar = () => {
  const t = useT('common');
  const brand = useBrand();
  //TODO: Add the name and surname of user in the navbar
  const { isAuthenticated, logOut, user } = useUser();
  const { onOpen } = useModal();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false); // Estado para el menú desplegable móvil
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };
  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };
  return (
    <>
      <nav
        className='w-full md:flex items-center justify-between p-3 gap-3 bg-brand shadow-md border-b border-brand-dark hidden  
      relative z-30 '>
        <div className='flex flex-col items-center justify-center z-20'>
          <Link to='/'>
            <img
              className='h-20 w-auto ml-[20px]'
              src={brand.logoLight}
              alt={brand.name}
            />
          </Link>
        </div>
        <div className='flex flex-col items-center justify-center gap-3 z-20'>
          <div className='flex items-center justify-end gap-3 w-full'>
            {!isAuthenticated ? (
              <button onClick={() => onOpen('login-form')}>
                <p
                  className='text-gray-200  text-sm py-1 px-2 rounded-md 
                 hover:bg-white hover:text-brand '>
                  {t('navbar.signIn')}
                </p>
              </button>
            ) : (
              <>
                {' '}
                <p className='text-sm text-gray-200'>
                  {t('navbar.welcome')} <em> {user.name}</em>
                </p>
                <UserButton />
              </>
            )}
          </div>

          <div className='flex flex-wrap items-center justify-center gap-3 text-center   '>
            <Link to='/'>
              <button
                className='py-1 px-2 rounded-lg text-sm w-full text-gray-200
           hover:bg-white hover:text-brand transition-all duration-300'>
                {t('navbar.home')}
              </button>
            </Link>{' '}
            <Link to='/about'>
              <button
                className='py-1 px-2 rounded-lg text-sm w-full text-gray-200
           hover:bg-white hover:text-brand transition-all duration-300'>
                {t('navbar.about')}
              </button>
            </Link>{' '}
            <Link to='/contact'>
              <button
                className=' py-1 px-2 text-sm w-full text-gray-200
           rounded-lg hover:bg-white hover:text-brand transition-all duration-300'>
                {t('navbar.contact')}
              </button>
            </Link>{' '}
            <LanguageSwitcher className='text-gray-200 ml-2' />
          </div>
        </div>
      </nav>
      <nav className='w-full bg-brand shadow-md border-b border-brand-dark md:hidden block relative z-30'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 z-20'>
          <div className='flex justify-between h-20'>
            <div className='flex'>
              <div className='flex-shrink-0 flex items-center'>
                <Link
                  to='/'
                  className='flex items-center gap-2'>
                  <img
                    className='h-14 w-auto'
                    src={brand.logoLight}
                    alt={brand.name}
                  />
                  {user?.name && (
                    <p className='text-white/70 text-[10px]'>
                      {t('navbar.welcomeUser', { name: user.name })}
                    </p>
                  )}
                </Link>
              </div>
              <div className=' sm:block sm:ml-6'>
                <div className='hidden  md:flex space-x-4'>
                  {/* Espacios adicionales aquí para links visibles siempre excepto en móvil */}
                  <Link
                    to='/'
                    className='text-gray-800 px-3 py-2 rounded-md text-sm font-medium'>
                    {t('navbar.home')}
                  </Link>
                  <Link
                    to='/about'
                    className='text-gray-800 px-3 py-2 rounded-md text-sm font-medium'>
                    {t('navbar.about')}
                  </Link>
                  <Link
                    to='/contact'
                    className='text-gray-800 px-3 py-2 rounded-md text-sm font-medium'>
                    {t('navbar.contact')}
                  </Link>
                  <button
                    onClick={toggleDropdown}
                    className='text-gray-800 px-3 py-2 rounded-md text-sm font-medium'>
                    {t('navbar.places')}
                  </button>
                  {isDropdownOpen && (
                    <ul className='absolute bg-white shadow-md rounded-md mt-2 py-1 w-48'>
                      <li
                        className='px-4 py-2 hover:bg-gray-100'
                        onClick={() => navigate('/visit-moraira')}>
                        Moraira
                      </li>
                      <li
                        className='px-4 py-2 hover:bg-gray-100'
                        onClick={() => navigate('/visit-benissa')}>
                        Benissa
                      </li>
                      <li
                        className='px-4 py-2 hover:bg-gray-100'
                        onClick={() => navigate('/visit-calpe')}>
                        Calpe
                      </li>
                      <li
                        className='px-4 py-2 hover:bg-gray-100'
                        onClick={() => navigate('/visit-altea')}>
                        Altea
                      </li>
                    </ul>
                  )}
                </div>
              </div>
            </div>
            <div className='flex items-center'>
              <div className='flex-shrink-0'>
                <button
                  onClick={toggleMenu}
                  className='inline-flex items-center justify-center p-2 rounded-md
                   focus:outline-none 
                 focus:ring-2 focus:ring-inset focus:ring-gray-500 md:hidden'>
                  <span className='sr-only'>{t('navbar.openMenu')}</span>
                  {/* Icono de menú hamburguesa */}
                  <svg
                    className='block h-6 w-6 text-gray-200'
                    xmlns='http://www.w3.org/2000/svg'
                    fill='none'
                    viewBox='0 0 24 24'
                    stroke='currentColor'
                    aria-hidden='true'>
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth='2'
                      d='M4 6h16M4 12h16m-7 6h7'
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Menú desplegable móvil */}
        <div className={clsx(`md:hidden`, isOpen ? 'block' : 'hidden')}>
          <div className='px-2 pt-2 pb-3 space-y-1 z-20'>
            <Link
              to='/'
              className='text-gray-200 block px-3 py-2 rounded-md text-base font-medium'
              onClick={toggleMenu}>
              {t('navbar.home')}
            </Link>
            <Link
              to='/about'
              className='text-gray-200 block px-3 py-2 rounded-md text-base font-medium'
              onClick={toggleMenu}>
              {t('navbar.about')}
            </Link>
            <Link
              to='/contact'
              className='text-gray-200 block px-3 py-2 rounded-md text-base font-medium'
              onClick={toggleMenu}>
              {t('navbar.contact')}
            </Link>
            <button
              onClick={toggleDropdown}
              className='text-gray-200 px-3 py-2 rounded-md text-base font-base font-medium'>
              {t('navbar.places')}
            </button>
            {isDropdownOpen && (
              <ul className='absolute bg-brand shadow-md rounded-md mt-2 py-1 w-48'>
                <li
                  className='px-4 py-2 hover:bg-gray-100 text-gray-200'
                  onClick={() => {
                    toggleMenu();
                    toggleDropdown();
                    navigate('/visit-moraira');
                  }}>
                  Moraira
                </li>
                <li
                  className='px-4 py-2 hover:bg-gray-100 text-gray-200'
                  onClick={() => {
                    toggleMenu();
                    toggleDropdown();
                    navigate('/visit-benissa');
                  }}>
                  Benissa
                </li>
                <li
                  className='px-4 py-2 hover:bg-gray-100 text-gray-200'
                  onClick={() => {
                    toggleMenu();
                    toggleDropdown();
                    navigate('/visit-calpe');
                  }}>
                  Calpe
                </li>
                <li
                  className='px-4 py-2 hover:bg-gray-100 text-gray-200'
                  onClick={() => {
                    toggleMenu();
                    toggleDropdown();
                    navigate('/visit-altea');
                  }}>
                  Altea
                </li>
              </ul>
            )}

            <LanguageSwitcher
              className='text-gray-200 px-3 py-2'
              onNavigate={() => setIsOpen(false)}
            />
            {!isAuthenticated && (
              <>
                <button
                  onClick={() => {
                    toggleMenu();
                    onOpen('login-form');
                  }}
                  className='text-gray-200 block w-full text-left px-3 py-2 rounded-md text-base font-medium'>
                  {t('navbar.mobileSignIn')}
                </button>
              </>
            )}

            {isAuthenticated && (
              <>
                <Link
                  to='/profile-panel'
                  className='text-gray-200 block px-3 py-2 rounded-md text-base
                  font-medium'
                  onClick={() => setIsOpen(!isOpen)}>
                  {' '}
                  {t('navbar.userPanel')}
                </Link>
                {user.isAdmin && (
                  <Link
                    to='/admin-panel'
                    onClick={toggleMenu}
                    className='text-gray-200 block px-3 py-2 rounded-md text-base font-medium'>
                    {t('navbar.adminPanel')}
                  </Link>
                )}
                <button
                  onClick={() => {
                    logOut();
                    toggleMenu();
                    navigate('/');
                  }}
                  className='text-gray-200 block w-full text-left px-3 py-2 rounded-md text-base font-medium'>
                  {t('navbar.logOut')}
                </button>
              </>
            )}
          </div>
        </div>
      </nav>
    </>
  );
};

export default Navbar;
