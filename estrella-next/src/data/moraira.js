const morairaCabecera = '/assets/morairaCabecera.png';
const cascoAntiguoMoraira = '/assets/cascoAntiguoMoraira.png';
const castilloMoraira = '/assets/castilloMoraira.png';
const playaMoraira = '/assets/playaMorairaAmpolla.png';
const rutaMiradores = '/assets/rutaMiradores.png';
const torreMoraira = '/assets/torreMoraira.png';
const covaCendra = '/assets/covaCendra.webp';

// Los textos de la cabecera viven en los diccionarios (namespaces places/home).
export const cabeceraMoraira = { image: morairaCabecera };

// Los textos (título y descripción de cada lugar) viven en i18n/messages/places; aquí solo índice e imagen.
export const queVerMoraira = [
  {
    index: 1,
    image: cascoAntiguoMoraira,
  },
  {
    index: 2,
    image: castilloMoraira,
  },
  {
    index: 3,
    image: playaMoraira,
  },
  {
    index: 4,
    image: rutaMiradores,
  },
  {
    index: 5,
    image: torreMoraira,
  },
  {
    index: 6,
    image: covaCendra,
  },
];
