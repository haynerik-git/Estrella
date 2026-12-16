'use client';

import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { useT } from '@/i18n/client';
import { getAllSettingsRequest, saveSettingsRequest } from '@/api/settings';
import { loadDefaultLegalHtml } from '@/lib/legal-default';
import { isEmptyHtml } from '@/lib/sanitize-html';
import { Field, Section } from './PropertyFormParts';
import RichTextEditor from './RichTextEditor';

const LANGS = ['es', 'en', 'fr', 'de'];
const DOCS = ['terms', 'privacy'];
const EMPTY = {
  contact: { email: '', phone: '', whatsapp: '', address: '', facebook: '', instagram: '' },
  legal: { terms: { es: '', en: '', fr: '', de: '' }, privacy: { es: '', en: '', fr: '', de: '' } },
};

const clone = (o) => JSON.parse(JSON.stringify(o));

export default function SettingsPage() {
  const t = useT('admin');
  const [data, setData] = useState(null); // estado editable
  const [orig, setOrig] = useState(null); // ultimo estado guardado
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [saving, setSaving] = useState(false);
  const [doc, setDoc] = useState('terms');
  const [lang, setLang] = useState('es');
  const [confirmReset, setConfirmReset] = useState(false);
  const [loadingDefault, setLoadingDefault] = useState(false);

  const load = async () => {
    setStatus('loading');
    try {
      const res = await getAllSettingsRequest();
      const d = { contact: { ...EMPTY.contact, ...res.data.contact }, legal: { ...clone(EMPTY.legal), ...res.data.legal } };
      setData(d);
      setOrig(clone(d));
      setStatus('ready');
    } catch (e) {
      setStatus('error');
    }
  };
  useEffect(() => { load(); }, []);

  const dirty = useMemo(() => !!data && JSON.stringify(data) !== JSON.stringify(orig), [data, orig]);

  // Aviso al salir con cambios sin guardar
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  useEffect(() => { setConfirmReset(false); }, [doc, lang]);

  const setContact = (field) => (e) => setData((d) => ({ ...d, contact: { ...d.contact, [field]: e.target.value } }));
  const setHtml = (html) => setData((d) => ({ ...d, legal: { ...d.legal, [doc]: { ...d.legal[doc], [lang]: html } } }));

  const save = async () => {
    setSaving(true);
    try {
      // Solo se envian los textos legales modificados
      const legal = {};
      for (const dk of DOCS) for (const l of LANGS) {
        if (data.legal[dk][l] !== orig.legal[dk][l]) { legal[dk] = legal[dk] || {}; legal[dk][l] = data.legal[dk][l]; }
      }
      await saveSettingsRequest({ contact: data.contact, ...(Object.keys(legal).length ? { legal } : {}) });
      await load();
      toast.success(t('settings.saved'));
    } catch (e) {
      toast.error(e?.response?.data?.message || t('settings.saveError'));
    } finally {
      setSaving(false);
    }
  };

  const loadDefault = async () => {
    setLoadingDefault(true);
    try {
      setHtml(await loadDefaultLegalHtml(doc, lang));
    } catch (e) {
      toast.error(t('settings.defaultError'));
    } finally {
      setLoadingDefault(false);
    }
  };

  if (status === 'loading') return <p className='a-muted'>{t('common.loading')}</p>;
  if (status === 'error') {
    return (
      <div className='a-card' style={{ padding: 20 }}>
        <p>{t('settings.loadError')}</p>
        <button type='button' className='a-btn' onClick={load}>{t('settings.retry')}</button>
      </div>
    );
  }

  const html = data.legal[doc][lang];
  const custom = !isEmptyHtml(html);
  const customIn = (dk, l) => !isEmptyHtml(data.legal[dk][l]);

  return (
    <div className='a-settings'>
      <div>
        <div>
          <Section title={t('settings.contact.title')} hint={t('settings.contact.hint')}>
            <div className='a-cols'>
              <Field id='st-email' label={t('settings.contact.email')}>
                <input id='st-email' type='email' value={data.contact.email} onChange={setContact('email')} placeholder='info@estrellaservice.com' />
              </Field>
              <Field id='st-phone' label={t('settings.contact.phone')}>
                <input id='st-phone' type='tel' value={data.contact.phone} onChange={setContact('phone')} placeholder='+34 645 254 744' />
              </Field>
            </div>
            <div className='a-cols'>
              <Field id='st-wa' label={t('settings.contact.whatsapp')} hint={t('settings.contact.whatsappHint')}>
                <input id='st-wa' type='tel' value={data.contact.whatsapp} onChange={setContact('whatsapp')} placeholder='+34 600 000 000' />
              </Field>
              <Field id='st-addr' label={t('settings.contact.address')} hint={t('settings.contact.addressHint')}>
                <textarea id='st-addr' rows={4} value={data.contact.address} onChange={setContact('address')} placeholder={'Pda. Salamanca, 5-C\nCP:03710 Calpe (Alicante)\nEspaña'} />
              </Field>
            </div>
            <div className='a-cols'>
              <Field id='st-fb' label='Facebook'>
                <input id='st-fb' type='url' value={data.contact.facebook} onChange={setContact('facebook')} placeholder='https://www.facebook.com/…' />
              </Field>
              <Field id='st-ig' label='Instagram'>
                <input id='st-ig' type='url' value={data.contact.instagram} onChange={setContact('instagram')} placeholder='https://www.instagram.com/…' />
              </Field>
            </div>
            <p className='a-muted' style={{ fontSize: 12.5 }}>{t('settings.contact.note')}</p>
          </Section>

          <Section title={t('settings.legal.title')} hint={t('settings.legal.hint')}>
            <div className='a-set-tabs'>
              <div className='a-seg' role='tablist' aria-label={t('settings.legal.doc')}>
                {DOCS.map((k) => (
                  <button key={k} type='button' role='tab' aria-selected={doc === k} className={doc === k ? 'on' : ''} onClick={() => setDoc(k)}>
                    {t(`settings.legal.${k}`)}
                  </button>
                ))}
              </div>
              <div className='a-seg' role='tablist' aria-label={t('settings.legal.lang')}>
                {LANGS.map((l) => (
                  <button key={l} type='button' role='tab' aria-selected={lang === l} className={lang === l ? 'on' : ''} onClick={() => setLang(l)}>
                    {l.toUpperCase()}{customIn(doc, l) ? <i className='a-dot-on' title={t('settings.legal.customDot')} /> : null}
                  </button>
                ))}
              </div>
            </div>

            <div className='a-set-state'>
              <span className={`a-chip ${custom ? 'ok' : ''}`}>{custom ? t('settings.legal.stateCustom') : t('settings.legal.stateOriginal')}</span>
              {!custom && (
                <button type='button' className='a-btn' onClick={loadDefault} disabled={loadingDefault}>
                  {loadingDefault ? t('common.loading') : t('settings.legal.loadDefault')}
                </button>
              )}
              {custom && !confirmReset && (
                <button type='button' className='a-btn' onClick={() => setConfirmReset(true)}>{t('settings.legal.reset')}</button>
              )}
              {custom && confirmReset && (
                <span className='a-set-confirm'>
                  {t('settings.legal.resetConfirm')}
                  <button type='button' className='a-btn d' onClick={() => { setHtml(''); setConfirmReset(false); }}>{t('settings.legal.resetYes')}</button>
                  <button type='button' className='a-btn' onClick={() => setConfirmReset(false)}>{t('common.cancel')}</button>
                </span>
              )}
            </div>
            {!custom && <p className='a-muted' style={{ fontSize: 12.5 }}>{t('settings.legal.originalNote')}</p>}

            <RichTextEditor key={`${doc}-${lang}`} value={html} onChange={setHtml} />
          </Section>
        </div>
      </div>

      <div className='a-savebar'>
        <span className='a-muted'>{dirty ? t('settings.unsaved') : t('settings.upToDate')}</span>
        <div className='a-sp' />
        <button type='button' className='a-btn' disabled={!dirty || saving} onClick={() => setData(clone(orig))}>{t('settings.discard')}</button>
        <button type='button' className='a-btn p' disabled={!dirty || saving} onClick={save}>{saving ? t('settings.saving') : t('settings.save')}</button>
      </div>
    </div>
  );
}
