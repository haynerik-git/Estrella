// Sanea el HTML del editor de texto enriquecido (lista blanca). Se usa al guardar (servidor) y,
// con el mismo codigo, al mostrar (front): estrella-next/src/lib/sanitize-html.js debe ser identico.
// Solo se emiten etiquetas generadas aqui: nunca se copian atributos ni etiquetas del original.

const ALLOWED = new Set(['p', 'br', 'strong', 'em', 'u', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'a', 'blockquote', 'hr']);
const VOID = new Set(['br', 'hr']);
const BLOCK = new Set(['p', 'h2', 'h3', 'h4', 'ul', 'ol', 'blockquote', 'hr']);
const TEXT_BLOCK = new Set(['p', 'h2', 'h3', 'h4']); // no pueden contener otros bloques
const RENAME = { b: 'strong', i: 'em', div: 'p', h1: 'h2', h5: 'h4', h6: 'h4', strike: null, span: null };
// Elementos cuyo contenido se descarta por completo
const DROP_CONTENT = ['script', 'style', 'iframe', 'object', 'embed', 'noscript', 'template', 'textarea', 'svg', 'math', 'head', 'title'];

const TAG = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/g;

const decodeEntities = (s) =>
  String(s)
    .replace(/&#x([0-9a-f]+);?/gi, (_, h) => String.fromCodePoint(Math.min(parseInt(h, 16), 0x10ffff)))
    .replace(/&#(\d+);?/g, (_, d) => String.fromCodePoint(Math.min(parseInt(d, 10), 0x10ffff)))
    .replace(/&(colon|newline|tab);?/gi, (_, n) => ({ colon: ':', newline: '\n', tab: '\t' })[n.toLowerCase()])
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&amp;/gi, '&');

const escapeAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Devuelve una URL segura o null. Solo http(s), mailto, tel, rutas relativas internas y anclas.
// Se quitan espacios, caracteres de control y de ancho cero antes de comprobar el esquema
// ("java\tscript:", "&#106;avascript:", etc.).
const INVISIBLE = new RegExp('[\\u0000-\\u0020\\u007f-\\u009f\\u200b-\\u200f\\u2028\\u2029\\ufeff]', 'g');
const CONTROL = new RegExp('[\\u0000-\\u001f\\u007f-\\u009f]', 'g');
export const safeUrl = (raw) => {
  const value = decodeEntities(raw).trim();
  const probe = value.replace(INVISIBLE, '');
  if (!probe) return null;
  if (/^(https?:|mailto:|tel:)/i.test(probe)) return value.length <= 2000 ? value.replace(CONTROL, '') : null;
  if (/^#/.test(probe) || (/^\/(?!\/)/.test(probe) && !/^\/\\/.test(probe))) return value.replace(CONTROL, '');
  return null;
};

export function sanitizeHtml(input) {
  let html = String(input ?? '');
  if (html.length > 400000) html = html.slice(0, 400000);
  html = html.replace(/<!--[\s\S]*?(-->|$)/g, '').replace(/<\?[\s\S]*?(\?>|>|$)/g, '').replace(/<!\[CDATA\[[\s\S]*?(\]\]>|$)/g, '');
  for (const name of DROP_CONTENT) {
    html = html.replace(new RegExp(`<${name}\\b(?:"[^"]*"|'[^']*'|[^'">])*>[\\s\\S]*?(?:<\\/${name}\\s*>|$)`, 'gi'), '');
  }

  const out = [];
  const stack = [];
  const text = (s) => s.replace(/</g, '&lt;').replace(/>/g, '&gt;');
  let last = 0;
  let m;
  TAG.lastIndex = 0;
  while ((m = TAG.exec(html))) {
    out.push(text(html.slice(last, m.index)));
    last = m.index + m[0].length;
    const closing = m[1] === '/';
    let name = m[2].toLowerCase();
    if (name in RENAME) name = RENAME[name];
    if (!name || !ALLOWED.has(name)) continue; // etiqueta no permitida: se quita, el texto se conserva
    if (closing) {
      const at = stack.lastIndexOf(name);
      if (at === -1) continue;
      while (stack.length - 1 > at) out.push(`</${stack.pop()}>`);
      out.push(`</${stack.pop()}>`);
      continue;
    }
    if (name === 'a') {
      const href = /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/i.exec(m[3]);
      const url = href ? safeUrl(href[1] ?? href[2] ?? href[3] ?? '') : null;
      if (!url) continue; // enlace sin URL valida: se descarta la etiqueta
      const ext = /^https?:/i.test(url) ? ' target="_blank" rel="noopener noreferrer"' : '';
      out.push(`<a href="${escapeAttr(url)}"${ext}>`);
      stack.push('a');
      continue;
    }
    // Un bloque no puede ir dentro de un parrafo/titulo (el navegador lo cierra solo): se cierra aqui
    if (BLOCK.has(name)) while (TEXT_BLOCK.has(stack[stack.length - 1])) out.push(`</${stack.pop()}>`);
    if (VOID.has(name)) { out.push(`<${name}>`); continue; }
    if (name === 'li' && stack[stack.length - 1] === 'li') out.push(`</${stack.pop()}>`); // <li> sin cerrar
    out.push(`<${name}>`);
    stack.push(name);
  }
  out.push(text(html.slice(last)));
  while (stack.length) out.push(`</${stack.pop()}>`);
  return out.join('').replace(/<p><\/p>/g, '');
}

// true si el HTML no contiene texto visible (p. ej. "<p><br></p>")
export const isEmptyHtml = (html) =>
  !String(html ?? '')
    .replace(/<(?!hr\b)[^>]*>/gi, '')
    .replace(/&nbsp;|&#160;|\u00a0/gi, ' ')
    .trim() && !/<hr\b/i.test(String(html ?? ''));
