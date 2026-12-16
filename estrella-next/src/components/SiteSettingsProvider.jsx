'use client';

import { createContext, useContext, useMemo } from 'react';
import { mergeContact } from '@/lib/contact';
import { mergeBrand } from '@/lib/brand';

const ContactContext = createContext(mergeContact(null));
const BrandContext = createContext(mergeBrand(null));

// Datos de contacto y marca editables desde el panel (se cargan en el servidor, con cache de 60 s).
export function SiteSettingsProvider({ contact, brand, children }) {
  const b = useMemo(() => mergeBrand(brand), [brand]);
  return (
    <ContactContext.Provider value={mergeContact(contact)}>
      <BrandContext.Provider value={b}>{children}</BrandContext.Provider>
    </ContactContext.Provider>
  );
}

export const useContact = () => useContext(ContactContext);
export const useBrand = () => useContext(BrandContext);
