const peñon = '/assets/penondeIfach.png';
const bannerPenon = '/assets/bannerPenon.jpg';
const calpe = '/assets/calp.png';
const salinas = '/assets/salinas.png';
const baños = '/assets/banosdelareina.png';
const playa = '/assets/playadecalpe.png';
const castillo = '/assets/Castillo.png';
const cascoantiguo = '/assets/cascoantiguo.png';
const muralla = '/assets/murallaroja.webp';
const puerto = '/assets/puerto.png';

// Los textos (título y descripción de cada lugar) viven en i18n/messages/places; aquí solo índice e imagen.
export const calpeInfo = [
  {
    index: 1,
    image: peñon,
  },
  {
    index: 2,
    image: salinas,
  },
  {
    index: 3,
    image: baños,
  },
  {
    index: 4,
    image: playa,
  },
  {
    index: 5,
    image: castillo,
  },
  {
    index: 6,
    image: muralla,
  },
  {
    index: 7,
    image: puerto,
  },
  {
    index: 8,
    image: cascoantiguo,
  },
];
// title/description: copia en español que aún lee components/VistitPlaces.jsx; las páginas usan el diccionario `places`.
// Los textos de la cabecera viven en los diccionarios (namespaces places/home).
export const cabeceraCalpe = { image: calpe };
