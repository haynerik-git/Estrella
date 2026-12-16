'use client';

import { useEffect } from 'react';
import { useUser } from '../context/user-context';
import { useNavigate } from '@/lib/router';
import SideNavDashbordUser from '../components/profile/SideNavDashboardUser';

const ProfilePanelPage = ({ children }) => {
  const { user, loading } = useUser();
  const navigate = useNavigate();
  // Se espera a que termine la comprobacion de sesion (al recargar o cambiar de idioma `user` es null un instante)
  useEffect(() => {
    if (!loading && !user) {
      navigate('/');
    }
  }, [user, loading]);
  return (
    <div className='admin-area flex overflow-hidden'>
      <div
        style={{
          position: 'fixed ',

          backgroundColor: 'rgb(243 244 246)',
        }}>
        <SideNavDashbordUser />
      </div>
      <main
        className='flex items-start w-full justify-center overflow-auto ml-[50px] md:ml-[80px]'
        style={{}}>
        {children}
      </main>
    </div>
  );
};

export default ProfilePanelPage;
