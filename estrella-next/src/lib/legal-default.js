// Convierte los textos legales originales (diccionario "legal") en HTML, para poder cargarlos en el
// editor del panel y modificarlos. Mientras un idioma no tenga texto propio, la web sigue usando el original.

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function termsDefaultHtml(m) {
  return (m?.terms?.sections || [])
    .map((s) => `<h2>${esc(s.title)}</h2>${(s.paragraphs || []).map((p) => `<p>${esc(p)}</p>`).join('')}`)
    .join('');
}

export function privacyDefaultHtml(m) {
  const p = m?.privacy;
  if (!p) return '';
  const list = (tag, items) => `<${tag}>${(items || []).map((i) => `<li>${esc(i)}</li>`).join('')}</${tag}>`;
  const block = (k) => (p[k] ? `<h2>${esc(p[k].title)}</h2><p>${esc(p[k].text)}</p>` : '');
  return [
    `<p>${esc(p.intro1)}</p>`,
    `<p>${esc(p.intro2Before)} <a href="https://www.estrellaservice.com">${esc(p.intro2Link)}</a> ${esc(p.intro2After)}</p>`,
    `<h2>${esc(p.collect?.title)}</h2><p>${esc(p.collect?.lead)}</p>${list('ol', p.collect?.items)}`,
    `<h3>${esc(p.cookies?.title)}</h3><p>${esc(p.cookies?.text)}</p>`,
    `<h2>${esc(p.use?.title)}</h2><p>${esc(p.use?.lead)}</p>${list('ul', p.use?.items)}`,
    ...['share', 'store', 'retention', 'changes', 'questions'].map(block),
  ].join('');
}

// Carga el diccionario original del idioma (solo cuando se pide) y devuelve su HTML.
export async function loadDefaultLegalHtml(doc, lang) {
  const mod = await {
    es: () => import('@/i18n/messages/legal/es'),
    en: () => import('@/i18n/messages/legal/en'),
    fr: () => import('@/i18n/messages/legal/fr'),
    de: () => import('@/i18n/messages/legal/de'),
  }[lang]();
  const m = mod.default;
  return doc === 'terms' ? termsDefaultHtml(m) : privacyDefaultHtml(m);
}
