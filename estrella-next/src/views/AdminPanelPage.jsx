'use client';

import { useEffect } from 'react';
import { useUser } from '../context/user-context';
import { useNavigate, useLocation, Link } from '@/lib/router';
import SideNavDashboard from '../components/admin/SideNavDashboard';
import { MobileTop, MobileNav } from '../components/admin/NavAdmin';
import { useT } from '@/i18n/client';

// Titulo, subtitulo y accion principal de cada pagina del panel (claves del namespace 'admin')
const pageMeta = (path) => {
  const p = path.replace(/\/$/, '');
  const action = (key, to) => ({ to, key });
  if (p === '/admin-panel') return { key: 'dashboard', action: action('newBooking', '/admin-panel/new-booking') };
  if (p === '/admin-panel/bookings') return { key: 'bookings', action: action('newBooking', '/admin-panel/new-booking') };
  if (p.startsWith('/admin-panel/bookings/')) return { key: 'bookingDetail' };
  if (p === '/admin-panel/new-booking') return { key: 'newBooking' };
  if (p === '/admin-panel/guests') return { key: 'users' };
  if (p.startsWith('/admin-panel/guests/')) return { key: 'userDetail' };
  if (p === '/admin-panel/houses') return { key: 'properties', action: action('createHouse', '/admin-panel/new-property') };
  if (p.startsWith('/admin-panel/houses/')) return { key: 'propertyDetail' };
  if (p.startsWith('/admin-panel/property/')) return { key: 'editProperty' };
  if (p === '/admin-panel/new-property') return { key: 'createHouse' };
  if (p === '/admin-panel/settings') return { key: 'settings' };
  if (p === '/admin-panel/brand') return { key: 'brand' };
  if (p.startsWith('/admin-panel/pdf-download')) return { key: 'pdf' };
  return { key: 'default' };
};

const AdminPanelPage = ({ children }) => {
  const t = useT('admin');
  const { user, loading } = useUser();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  // Hay que esperar a que termine la comprobacion de sesion: al recargar la pagina (por ejemplo al
  // cambiar de idioma) `user` es null un instante y, sin esta espera, se redirigia a la home.
  useEffect(() => {
    if (!loading && (!user || !user.isAdmin)) {
      navigate('/');
    }
  }, [user, loading]);
  const meta = pageMeta(pathname);
  const title = t(`page.${meta.key}.title`);
  const sub = t.has(`page.${meta.key}.sub`) ? t(`page.${meta.key}.sub`) : '';
  return (
    <div className='admin-area adm'>
      <SideNavDashboard />
      <div className='a-main'>
        <MobileTop />
        <header className='a-top'>
          <div>
            <h1>{title}</h1>
            {sub && <div className='sub'>{sub}</div>}
          </div>
          <div className='a-sp' />
          {meta.action && (
            <Link to={meta.action.to} className='a-btn p'>
              {t(`action.${meta.action.key}`)}
            </Link>
          )}
        </header>
        <main className='a-content'>{children}</main>
      </div>
      <MobileNav />
    </div>
  );
};

export default AdminPanelPage;
