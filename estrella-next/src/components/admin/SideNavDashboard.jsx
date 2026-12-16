'use client';

import { NavLink } from '@/lib/router';
import { useUser } from '../../context/user-context';
import { useHouses } from '../../context/houses-context';
import { initials } from './adminUi';
import { useT } from '@/i18n/client';
import LanguageSwitcher from '../LanguageSwitcher';
import { useBrand } from '../SiteSettingsProvider';

export const NAV = [
  { key: 'dashboard', icon: '▦', link: '/admin-panel', end: true },
  { key: 'bookings', icon: '▤', link: '/admin-panel/bookings' },
  { key: 'newBooking', icon: '＋', link: '/admin-panel/new-booking' },
  { key: 'users', icon: '☺', link: '/admin-panel/guests' },
  { key: 'properties', icon: '⌂', link: '/admin-panel/houses' },
  { key: 'createHouse', icon: '✚', link: '/admin-panel/new-property' },
  { key: 'settings', icon: '⚙', link: '/admin-panel/settings' },
  { key: 'brand', icon: '◐', link: '/admin-panel/brand' },
];

// Barra lateral del panel (escritorio). En movil se usa la barra inferior (MobileNav).
const SideNavDashboard = () => {
  const t = useT('admin');
  const brand = useBrand();
  const { user, logOut } = useUser();
  const { reservations } = useHouses();
  const pending = (reservations || []).filter((r) => !r.accepted && !r.canceled).length;
  return (
    <aside className='a-side'>
      <NavLink to='/' className='a-brand'>
        <i>★</i>{brand.name}
      </NavLink>
      <div className='a-sec'>{t('nav.manage')}</div>
      <nav className='a-nav'>
        {NAV.map((item) => (
          <NavLink key={item.link} to={item.link} end={item.end}>
            <span style={{ width: 18, textAlign: 'center' }}>{item.icon}</span>
            {t(`nav.${item.key}`)}
            {item.link === '/admin-panel/bookings' && pending > 0 && <span className='pill'>{pending}</span>}
          </NavLink>
        ))}
      </nav>
      <div className='a-sec'>{t('nav.site')}</div>
      <nav className='a-nav'>
        <NavLink to='/' end>
          <span style={{ width: 18, textAlign: 'center' }}>↗</span>{t('nav.viewSite')}
        </NavLink>
      </nav>
      <LanguageSwitcher className='a-lang' />
      <div className='a-me'>
        <div className='a-av'>{initials(user?.name, user?.surname)}</div>
        <div>
          <b style={{ color: '#fff', fontSize: 13, display: 'block' }}>{user?.name || t('nav.admin')}</b>
          <button type='button' onClick={() => logOut(user?._id)}>{t('nav.logout')}</button>
        </div>
      </div>
    </aside>
  );
};

export default SideNavDashboard;
