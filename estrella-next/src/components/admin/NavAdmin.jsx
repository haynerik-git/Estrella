'use client';

import { NavLink } from '@/lib/router';
import { useT } from '@/i18n/client';
import LanguageSwitcher from '../LanguageSwitcher';
import { NAV } from './SideNavDashboard';
import { useBrand } from '../SiteSettingsProvider';

// Barra superior (logo + idioma) y navegacion inferior para movil. En escritorio no se ven (ver .a-mtop / .a-mnav).
export const MobileTop = () => {
  const brand = useBrand();
  return (
  <div className='a-mtop'>
    <span>★</span>
    <span>{brand.name}</span>
    <span style={{ marginLeft: 'auto' }}><LanguageSwitcher className='a-lang' /></span>
  </div>
  );
};

export const MobileNav = () => {
  const t = useT('admin');
  return (
    <nav className='a-mnav' aria-label={t('nav.aria')}>
      {NAV.filter((n) => n.link !== '/admin-panel/new-property').map((item) => (
        <NavLink key={item.link} to={item.link} end={item.end}>
          <span style={{ fontSize: 18 }}>{item.icon}</span>
          {item.key === 'newBooking' ? t('nav.newShort') : t(`nav.${item.key}`)}
        </NavLink>
      ))}
    </nav>
  );
};

export default MobileTop;
