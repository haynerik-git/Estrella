import Settings from '../models/settings.model.js';
import { sanitizeHtml, isEmptyHtml, safeUrl } from '../libs/sanitizeHtml.js';
import { cleanBrand, brandView } from './brand.controller.js';
import { cleanupBrandFiles } from '../libs/brandUploads.js';

const LANGS = ['es', 'en', 'fr', 'de'];
const DOCS = ['terms', 'privacy'];
const MAX_HTML = 200000;

const load = async () => (await Settings.findOne({ key: 'site' })) || new Settings({ key: 'site' });

const publicContact = (s) => ({
  email: s.contact?.email || '',
  phone: s.contact?.phone || '',
  whatsapp: s.contact?.whatsapp || '',
  address: s.contact?.address || '',
  facebook: s.contact?.facebook || '',
  instagram: s.contact?.instagram || '',
});

// Publico: datos de contacto (la web los pide con cache de 60 s)
export const getContact = async (req, res) => {
  try {
    res.set('Cache-Control', 'public, max-age=30');
    return res.status(200).json(publicContact(await load()));
  } catch (error) {
    return res.status(500).json({ message: 'No se pudieron cargar los datos de contacto' });
  }
};

// Publico: marca (logo, colores, tipografia...). La web la pide con cache de 60 s.
export const getBrand = async (req, res) => {
  try {
    res.set('Cache-Control', 'public, max-age=30');
    return res.status(200).json(brandView(await load()));
  } catch (error) {
    return res.status(500).json({ message: 'No se pudo cargar la marca' });
  }
};

// Publico: texto legal de un idioma ({ html: '' } si no hay texto propio => la web usa el original)
export const getLegal = async (req, res) => {
  try {
    const { doc } = req.params;
    const lang = LANGS.includes(req.query.lang) ? req.query.lang : 'es';
    if (!DOCS.includes(doc)) return res.status(404).json({ message: 'Documento no encontrado' });
    const s = await load();
    res.set('Cache-Control', 'public, max-age=30');
    return res.status(200).json({ html: sanitizeHtml(s.legal?.[doc]?.[lang] || '') });
  } catch (error) {
    return res.status(500).json({ message: 'No se pudo cargar el documento' });
  }
};

// Admin: todo el contenido editable
export const getAllSettings = async (req, res) => {
  try {
    const s = await load();
    const legal = {};
    for (const doc of DOCS) {
      legal[doc] = {};
      for (const l of LANGS) legal[doc][l] = s.legal?.[doc]?.[l] || '';
    }
    return res.status(200).json({ contact: publicContact(s), legal, brand: brandView(s), updatedAt: s.updatedAt || null });
  } catch (error) {
    return res.status(500).json({ message: 'No se pudieron cargar los ajustes' });
  }
};

const clean = (v, max = 200) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);

// Admin: guarda contacto y/o textos legales (solo los campos enviados). El HTML se sanea siempre aqui.
export const updateSettings = async (req, res) => {
  try {
    const { contact, legal, brand } = req.body || {};
    const update = {};

    if (contact && typeof contact === 'object') {
      const email = clean(contact.email, 120);
      if (email && !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)) {
        return res.status(400).json({ message: 'El correo electrónico no es válido' });
      }
      const phone = clean(contact.phone, 40);
      if (phone && !/^[+()\d\s.\-]{5,40}$/.test(phone)) {
        return res.status(400).json({ message: 'El teléfono no es válido (use solo números, espacios y +)' });
      }
      const whatsapp = clean(contact.whatsapp, 40);
      if (whatsapp && !/^[+()\d\s.\-]{5,40}$/.test(whatsapp)) {
        return res.status(400).json({ message: 'El WhatsApp no es válido (use solo números, espacios y +)' });
      }
      for (const field of ['facebook', 'instagram']) {
        const v = clean(contact[field], 300);
        if (v && !/^https?:\/\//i.test(safeUrl(v) || '')) {
          return res.status(400).json({ message: `El enlace de ${field} debe empezar por http:// o https://` });
        }
        update[`contact.${field}`] = v;
      }
      update['contact.email'] = email;
      update['contact.phone'] = phone;
      update['contact.whatsapp'] = whatsapp;
      update['contact.address'] = String(contact.address ?? '')
        .split(/\r?\n/)
        .map((l) => clean(l, 120))
        .filter(Boolean)
        .slice(0, 6)
        .join('\n');
    }

    if (legal && typeof legal === 'object') {
      for (const doc of DOCS) {
        if (!legal[doc] || typeof legal[doc] !== 'object') continue;
        for (const l of LANGS) {
          if (typeof legal[doc][l] !== 'string') continue;
          if (legal[doc][l].length > MAX_HTML) {
            return res.status(400).json({ message: 'El texto es demasiado largo' });
          }
          const html = sanitizeHtml(legal[doc][l]);
          update[`legal.${doc}.${l}`] = isEmptyHtml(html) ? '' : html;
        }
      }
    }

    if (brand && typeof brand === 'object') {
      const r = cleanBrand(brand);
      if (r.error) return res.status(400).json({ message: r.error });
      Object.assign(update, r.update);
    }

    if (!Object.keys(update).length) return res.status(400).json({ message: 'No hay nada que guardar' });
    const saved = await Settings.findOneAndUpdate({ key: 'site' }, { $set: update }, { upsert: true, new: true, setDefaultsOnInsert: true });
    if (brand) cleanupBrandFiles(brandView(saved)); // sin esperar: solo borra archivos antiguos sin usar
    return res.status(200).json({ message: 'success' });
  } catch (error) {
    console.error('[settings] error al guardar:', error?.message);
    return res.status(500).json({ message: 'No se pudieron guardar los ajustes' });
  }
};
