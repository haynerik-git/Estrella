'use client';

import { Toaster } from 'sonner';
import { I18nProvider } from '@/i18n/client';
import { HousesProvider } from '@/context/houses-context';
import { UserProvider } from '@/context/user-context';
import { ModalProvider } from '@/providers/modal-provider';
import Navbar from '@/components/Navbar';
import Details from '@/components/Details';
import Footer from '@/components/Footer';
import { SiteSettingsProvider } from '@/components/SiteSettingsProvider';

// Equivalente a main.jsx + App.jsx del proyecto original (Vite).
export default function Providers({ locale, messages, initialHouses, contact, brand, children }) {
  return (
    <I18nProvider
      locale={locale}
      messages={messages}
      brandName={brand?.isCustomName ? brand.name : ''}>
      <SiteSettingsProvider contact={contact} brand={brand}>
      <HousesProvider initialHouses={initialHouses}>
        <UserProvider>
          <Navbar />
          <ModalProvider />
          <Toaster
            position='top-right'
            richColors
          />
          <Details />
          {children}
          <Footer />
        </UserProvider>
      </HousesProvider>
      </SiteSettingsProvider>
    </I18nProvider>
  );
}
