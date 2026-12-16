// Datos de contacto por defecto. Los ajustes guardados en el panel (Ajustes > Contacto) tienen prioridad;
// un campo vacio en el panel vuelve a estos valores.
export const DEFAULT_CONTACT = {
  email: 'info@estrellaservice.com',
  phone: '+34 645 254 744',
  whatsapp: '',
  address: '', // vacio => se usan las lineas del diccionario "contact"
  facebook: 'https://www.facebook.com/Estrella-Service-Costa-Blanca-108404487437777',
  instagram: '',
};

export function mergeContact(saved) {
  const out = { ...DEFAULT_CONTACT };
  if (saved && typeof saved === 'object') {
    for (const key of Object.keys(DEFAULT_CONTACT)) {
      if (typeof saved[key] === 'string' && saved[key].trim()) out[key] = saved[key].trim();
    }
  }
  return out;
}

const digits = (v) => String(v || '').replace(/[^\d+]/g, '');
export const telHref = (phone) => `tel:${digits(phone)}`;
export const waHref = (phone) => `https://wa.me/${String(phone || '').replace(/\D/g, '')}`;
export const addressLines = (address) => String(address || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
