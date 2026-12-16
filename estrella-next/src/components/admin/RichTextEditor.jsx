'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  MdFormatBold, MdFormatItalic, MdFormatUnderlined, MdFormatListBulleted, MdFormatListNumbered,
  MdFormatQuote, MdLink, MdLinkOff, MdFormatClear, MdUndo, MdRedo, MdCode, MdHorizontalRule,
} from 'react-icons/md';
import { sanitizeHtml, safeUrl } from '@/lib/sanitize-html';
import { useT } from '@/i18n/client';

// "ejemplo.com" => https://ejemplo.com · "a@b.com" => mailto: · "+34 600 000 000" => tel:
function normalizeUrl(input) {
  const v = String(input || '').trim();
  if (!v) return null;
  let url = v;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(v) && !v.startsWith('/') && !v.startsWith('#')) {
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) url = `mailto:${v}`;
    else if (/^[+\d][\d\s().-]{5,}$/.test(v)) url = `tel:${v.replace(/[^\d+]/g, '')}`;
    else url = `https://${v}`;
  }
  return safeUrl(url);
}

const BtnBase = ({ label, on, onRun, children, disabled, locked }) => (
  <button
    type='button'
    className={`a-rte-btn${on ? ' on' : ''}`}
    title={label}
    aria-label={label}
    aria-pressed={on === undefined ? undefined : !!on}
    disabled={disabled || locked}
    onMouseDown={(e) => e.preventDefault()}
    onClick={onRun}>
    {children}
  </button>
);

const BLOCKS = [
  ['p', 'p'],
  ['h2', 'h2'],
  ['h3', 'h3'],
  ['blockquote', 'quote'],
];

/**
 * Editor de texto enriquecido (sin dependencias): contentEditable + document.execCommand.
 * Genera solo HTML de la lista blanca de lib/sanitize-html (titulos, negrita, cursiva, subrayado,
 * listas, cita, enlaces y separador); lo pegado desde Word/web se limpia al pegar.
 * `value` y `onChange` trabajan con HTML ya saneado.
 */
export default function RichTextEditor({ value, onChange, minHeight = 360 }) {
  const t = useT('admin');
  const areaRef = useRef(null);
  const lastRef = useRef(null); // ultimo HTML emitido: evita reescribir el DOM mientras se escribe
  const rangeRef = useRef(null); // seleccion guardada al abrir el cuadro del enlace
  const [source, setSource] = useState(false);
  const [state, setState] = useState({ bold: false, italic: false, underline: false, ul: false, ol: false, block: 'p', link: false });
  const [link, setLink] = useState({ open: false, url: '', error: false });

  const emit = useCallback(() => {
    const el = areaRef.current;
    if (!el) return;
    const clean = sanitizeHtml(el.innerHTML);
    lastRef.current = clean;
    onChange?.(clean);
  }, [onChange]);

  // Valor externo (carga inicial, "cargar texto actual", cambio de pestana): se vuelca al editor
  useEffect(() => {
    const el = areaRef.current;
    if (!el || source) return;
    if (value !== lastRef.current) {
      el.innerHTML = sanitizeHtml(value || '');
      lastRef.current = value || '';
    }
  }, [value, source]);

  const insideEditor = () => {
    const sel = typeof window !== 'undefined' ? window.getSelection() : null;
    return !!(sel && sel.rangeCount && areaRef.current && areaRef.current.contains(sel.anchorNode));
  };

  const refresh = useCallback(() => {
    if (!insideEditor()) return;
    const q = (c) => { try { return document.queryCommandState(c); } catch { return false; } };
    let block = 'p';
    try { block = String(document.queryCommandValue('formatBlock') || 'p').toLowerCase().replace(/[<>]/g, ''); } catch { /* sin estado */ }
    const node = window.getSelection().anchorNode;
    const el = node && (node.nodeType === 1 ? node : node.parentElement);
    setState({
      bold: q('bold'), italic: q('italic'), underline: q('underline'),
      ul: q('insertUnorderedList'), ol: q('insertOrderedList'),
      block: block === 'div' || block === 'li' ? 'p' : block,
      link: !!(el && el.closest && el.closest('a')),
    });
  }, []);

  useEffect(() => {
    document.addEventListener('selectionchange', refresh);
    return () => document.removeEventListener('selectionchange', refresh);
  }, [refresh]);

  const exec = (cmd, arg) => {
    const el = areaRef.current;
    if (!el) return;
    el.focus();
    try { document.execCommand('styleWithCSS', false, false); } catch { /* opcional */ }
    document.execCommand(cmd, false, arg);
    emit();
    refresh();
  };

  const setBlock = (tag) => exec('formatBlock', state.block === tag && tag !== 'p' ? 'p' : tag);

  const onInput = () => {
    const el = areaRef.current;
    // Texto suelto en la raiz (editor vacio): se envuelve en un parrafo
    if (el && el.firstChild && el.firstChild.nodeType === 3) document.execCommand('formatBlock', false, 'p');
    emit();
  };

  const onPaste = (e) => {
    e.preventDefault();
    const cd = e.clipboardData;
    const html = cd.getData('text/html');
    const text = cd.getData('text/plain');
    if (html) document.execCommand('insertHTML', false, sanitizeHtml(html));
    else document.execCommand('insertText', false, text);
    emit();
  };

  const openLink = () => {
    const sel = window.getSelection();
    if (!insideEditor()) { areaRef.current?.focus(); }
    rangeRef.current = sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
    const node = sel.anchorNode;
    const el = node && (node.nodeType === 1 ? node : node.parentElement);
    const a = el && el.closest ? el.closest('a') : null;
    setLink({ open: true, url: a ? a.getAttribute('href') || '' : '', error: false });
  };

  const applyLink = () => {
    const url = normalizeUrl(link.url);
    if (!url) { setLink((l) => ({ ...l, error: true })); return; }
    const el = areaRef.current;
    el.focus();
    const sel = window.getSelection();
    if (rangeRef.current) { sel.removeAllRanges(); sel.addRange(rangeRef.current); }
    if (sel.isCollapsed) {
      const label = url.replace(/^(mailto:|tel:)/i, '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
      document.execCommand('insertHTML', false, `<a href="${url.replace(/"/g, '&quot;')}">${label}</a>`);
    } else {
      document.execCommand('createLink', false, url);
    }
    setLink({ open: false, url: '', error: false });
    emit();
    refresh();
  };

  const onKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openLink(); }
  };

  return (
    <div className='a-rte'>
      <div className='a-rte-bar' role='toolbar' aria-label={t('rte.toolbar')}>
        <div className='a-rte-grp'>
          {BLOCKS.map(([tag, key]) => (
            <BtnBase locked={source} key={tag} label={t(`rte.${key}`)} on={state.block === tag} onRun={() => setBlock(tag)}>
              {tag === 'p' ? '¶' : tag === 'blockquote' ? <MdFormatQuote size={18} /> : tag.toUpperCase()}
            </BtnBase>
          ))}
        </div>
        <div className='a-rte-grp'>
          <BtnBase locked={source} label={t('rte.bold')} on={state.bold} onRun={() => exec('bold')}><MdFormatBold size={18} /></BtnBase>
          <BtnBase locked={source} label={t('rte.italic')} on={state.italic} onRun={() => exec('italic')}><MdFormatItalic size={18} /></BtnBase>
          <BtnBase locked={source} label={t('rte.underline')} on={state.underline} onRun={() => exec('underline')}><MdFormatUnderlined size={18} /></BtnBase>
        </div>
        <div className='a-rte-grp'>
          <BtnBase locked={source} label={t('rte.bullets')} on={state.ul} onRun={() => exec('insertUnorderedList')}><MdFormatListBulleted size={18} /></BtnBase>
          <BtnBase locked={source} label={t('rte.numbers')} on={state.ol} onRun={() => exec('insertOrderedList')}><MdFormatListNumbered size={18} /></BtnBase>
          <BtnBase locked={source} label={t('rte.divider')} onRun={() => exec('insertHorizontalRule')}><MdHorizontalRule size={18} /></BtnBase>
        </div>
        <div className='a-rte-grp'>
          <BtnBase locked={source} label={t('rte.link')} on={state.link} onRun={openLink}><MdLink size={18} /></BtnBase>
          <BtnBase locked={source} label={t('rte.unlink')} onRun={() => exec('unlink')} disabled={!state.link}><MdLinkOff size={18} /></BtnBase>
          <BtnBase locked={source} label={t('rte.clear')} onRun={() => exec('removeFormat')}><MdFormatClear size={18} /></BtnBase>
        </div>
        <div className='a-rte-grp'>
          <BtnBase locked={source} label={t('rte.undo')} onRun={() => exec('undo')}><MdUndo size={18} /></BtnBase>
          <BtnBase locked={source} label={t('rte.redo')} onRun={() => exec('redo')}><MdRedo size={18} /></BtnBase>
        </div>
        <div className='a-rte-grp a-rte-end'>
          <button
            type='button'
            className={`a-rte-btn wide${source ? ' on' : ''}`}
            title={t('rte.source')}
            aria-pressed={source}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => { lastRef.current = null; setSource((v) => !v); }}>
            <MdCode size={18} /> {source ? t('rte.visual') : 'HTML'}
          </button>
        </div>
      </div>

      {link.open && !source && (
        <div className='a-rte-link'>
          <input
            autoFocus
            type='text'
            inputMode='url'
            value={link.url}
            placeholder={t('rte.linkPlaceholder')}
            aria-label={t('rte.link')}
            onChange={(e) => setLink({ open: true, url: e.target.value, error: false })}
            onKeyDown={(e) => {
              if (e.key === 'Enter') { e.preventDefault(); applyLink(); }
              if (e.key === 'Escape') setLink({ open: false, url: '', error: false });
            }}
          />
          <button type='button' className='a-btn pri' onClick={applyLink}>{t('rte.linkApply')}</button>
          <button type='button' className='a-btn' onClick={() => setLink({ open: false, url: '', error: false })}>{t('common.cancel')}</button>
          {link.error && <span className='a-rte-err' role='alert'>{t('rte.linkInvalid')}</span>}
        </div>
      )}

      {source ? (
        <textarea
          className='a-rte-src'
          style={{ minHeight }}
          spellCheck={false}
          value={value || ''}
          aria-label='HTML'
          onChange={(e) => onChange?.(e.target.value)}
          onBlur={(e) => onChange?.(sanitizeHtml(e.target.value))}
        />
      ) : (
        <div
          ref={areaRef}
          className='a-rte-area legal-rich'
          style={{ minHeight }}
          contentEditable
          suppressContentEditableWarning
          role='textbox'
          aria-multiline='true'
          aria-label={t('rte.area')}
          spellCheck
          onFocus={() => { try { document.execCommand('defaultParagraphSeparator', false, 'p'); } catch { /* opcional */ } }}
          onInput={onInput}
          onPaste={onPaste}
          onKeyDown={onKeyDown}
          onKeyUp={refresh}
          onMouseUp={refresh}
          onBlur={emit}
          onDrop={(e) => { if (e.dataTransfer?.files?.length) e.preventDefault(); }}
        />
      )}
    </div>
  );
}
