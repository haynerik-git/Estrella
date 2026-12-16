import mongoose from 'mongoose';

const perLang = { es: { type: String, default: '' }, en: { type: String, default: '' }, fr: { type: String, default: '' }, de: { type: String, default: '' } };

// Ajustes del sitio: un unico documento (key = 'site').
// contact: datos de contacto que se muestran en la web. legal: textos HTML por idioma;
// si un idioma esta vacio, la web usa el texto original incluido en el codigo.
const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'site', unique: true },
    contact: {
      email: { type: String, default: '', trim: true },
      phone: { type: String, default: '', trim: true },
      whatsapp: { type: String, default: '', trim: true },
      address: { type: String, default: '' }, // una linea por fila
      facebook: { type: String, default: '', trim: true },
      instagram: { type: String, default: '', trim: true },
    },
    legal: {
      terms: perLang,
      privacy: perLang,
    },
    // Marca blanca: todo vacio/null => la web usa los valores originales del codigo
    brand: {
      name: { type: String, default: '', trim: true },
      slogan: perLang,
      logoLight: { type: String, default: '' }, // logo para fondos de color (cabecera)
      logoDark: { type: String, default: '' }, // logo para fondos claros (datos estructurados)
      favicon: { type: String, default: '' },
      ogImage: { type: String, default: '' }, // imagen al compartir en redes
      hero: {
        image: { type: String, default: '' },
        title: perLang,
        overlay: { type: Number, default: null }, // 0-80 (% de oscurecimiento)
        height: { type: String, default: '' }, // compact | standard | tall
      },
      theme: {
        brand: { type: String, default: '' },
        brandDark: { type: String, default: '' },
        brandSoft: { type: String, default: '' },
        fontHeading: { type: String, default: '' },
        fontBody: { type: String, default: '' },
        fontScript: { type: String, default: '' },
        radius: { type: String, default: '' }, // sharp | soft | round
        shadow: { type: String, default: '' }, // none | soft | strong
        cardStyle: { type: String, default: '' }, // shadow | outline | flat
        cardImage: { type: String, default: '' }, // landscape | square | wide | portrait
        gridCols: { type: Number, default: null }, // 2 | 3 | 4
        accent: { type: String, default: '' }, // color calido de acento
        sand: { type: String, default: '' }, // fondo calido de secciones
      },
      // Secciones nuevas de la home: enabled null = visible; textos vacios = texto por defecto de la web
      home: {
        why: {
          enabled: { type: Boolean, default: undefined },
          title: perLang,
          items: [{ _id: false, title: perLang, text: perLang }],
        },
        dest: { enabled: { type: Boolean, default: undefined }, title: perLang },
        cta: { enabled: { type: Boolean, default: undefined }, title: perLang, text: perLang },
      },
      // Miniaturas (tarjetas de villa) de la home y del listado
      cards: {
        model: { type: String, default: '' }, // classic | overlay | row | minimal
        hover: { type: String, default: '' }, // lift | zoom | none
        photos: { type: String, default: '' }, // single | carousel
        sort: { type: String, default: '' }, // created | newest | manual | priceAsc | name
        perPage: { type: Number, default: null }, // 8 | 12 | 24 (null = todas)
        // null = valor por defecto de la web
        show: {
          description: { type: Boolean, default: undefined },
          icons: { type: Boolean, default: undefined },
          price: { type: Boolean, default: undefined },
          badges: { type: Boolean, default: undefined },
          button: { type: Boolean, default: undefined },
        },
      },
    },
  },
  { timestamps: true }
);

export default mongoose.model('Settings', settingsSchema);
