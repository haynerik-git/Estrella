'use client';

import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { useT, useLocale } from '@/i18n/client';
import { getAllSettingsRequest, saveSettingsRequest } from '@/api/settings';
import { saveHouseOrderRequest } from '@/api/properties';
import { useHouses } from '@/context/houses-context';
import { sortHouses } from '@/lib/house-cards';
import {
  LANGS, DEFAULT_THEME, DEFAULT_BRAND, FONT_META, FONTS_HEADING, FONTS_BODY, FONTS_SCRIPT, PALETTES,
  RADIUS, SHADOW, CARD_STYLE, CARD_IMAGE, HERO_HEIGHT, GRID_COLS,
  CARD_MODEL, CARD_HOVER, CARD_PHOTOS, HOME_SORT, PER_PAGE, CARD_SHOW, DEFAULT_CARDS, HOME_WHY_COUNT,
  mergeBrand, resolvePalette, contrastRatio, deriveDark, deriveSoft, googleFontsHref,
} from '@/lib/brand';
import { Field, Section } from './PropertyFormParts';
import BrandImageUpload from './BrandImageUpload';
import BrandPreview from './BrandPreview';

const clone = (o) => JSON.parse(JSON.stringify(o));
const EMPTY = {
  name: '',
  slogan: { es: '', en: '', fr: '', de: '' },
  logoLight: '', logoDark: '', favicon: '', ogImage: '',
  hero: { image: '', title: { es: '', en: '', fr: '', de: '' }, overlay: null, height: '' },
  theme: { brand: '', brandDark: '', brandSoft: '', accent: '', sand: '', fontHeading: '', fontBody: '', fontScript: '', radius: '', shadow: '', cardStyle: '', cardImage: '', gridCols: null },
  cards: { model: '', hover: '', photos: '', sort: '', perPage: null, show: { description: null, icons: null, price: null, badges: null, button: null } },
  home: {
    why: { enabled: null, title: { es: '', en: '', fr: '', de: '' }, items: Array.from({ length: 4 }, () => ({ title: { es: '', en: '', fr: '', de: '' }, text: { es: '', en: '', fr: '', de: '' } })) },
    dest: { enabled: null, title: { es: '', en: '', fr: '', de: '' } },
    cta: { enabled: null, title: { es: '', en: '', fr: '', de: '' }, text: { es: '', en: '', fr: '', de: '' } },
  },
};
// Completa lo recibido del servidor con la estructura vacia (siempre 4 ventajas y los 4 idiomas)
const mergeHomeData = (h) => {
  const perLang = (o) => ({ ...EMPTY.home.dest.title, ...(o || {}) });
  return {
    why: { enabled: h?.why?.enabled ?? null, title: perLang(h?.why?.title), items: Array.from({ length: HOME_WHY_COUNT }, (_, i) => ({ title: perLang(h?.why?.items?.[i]?.title), text: perLang(h?.why?.items?.[i]?.text) })) },
    dest: { enabled: h?.dest?.enabled ?? null, title: perLang(h?.dest?.title) },
    cta: { enabled: h?.cta?.enabled ?? null, title: perLang(h?.cta?.title), text: perLang(h?.cta?.text) },
  };
};
const HEX = /^#[0-9a-f]{6}$/i;
// Formato de foto que usa cada modelo cuando no se ha elegido uno
const MODEL_RATIO = { classic: 'landscape', row: 'landscape', overlay: 'portrait', minimal: 'square' };

// Selector de opciones en forma de botones (el valor '' = el de por defecto)
const Seg = ({ value, options, onChange, label, render }) => (
  <div className='a-seg' role='radiogroup' aria-label={label}>
    {options.map((o) => (
      <button key={String(o)} type='button' role='radio' aria-checked={value === o} className={value === o ? 'on' : ''} onClick={() => onChange(o)}>
        {render(o)}
      </button>
    ))}
  </div>
);

// Carga de fuentes de Google solo en esta pagina, para ver cada tipografia en los selectores y en la vista previa
function useFontsPreview(theme) {
  useEffect(() => {
    const href = googleFontsHref({ ...DEFAULT_THEME, ...theme, fontHeading: theme.fontHeading || DEFAULT_THEME.fontHeading, fontBody: theme.fontBody || DEFAULT_THEME.fontBody, fontScript: theme.fontScript || DEFAULT_THEME.fontScript });
    if (!href) return undefined;
    const link = document.createElement('link');
    link.rel = 'stylesheet'; link.href = href;
    document.head.appendChild(link);
    return () => link.remove();
  }, [theme.fontHeading, theme.fontBody, theme.fontScript]);
}

// Mini-dibujo de cada modelo de tarjeta (selector de modelo)
function ModelIcon({ model }) {
  const c = 'currentColor';
  return (
    <svg viewBox='0 0 80 56' width='80' height='56' aria-hidden='true' className='a-model-ic'>
      {model === 'classic' && (<><rect x='14' y='3' width='52' height='50' rx='5' fill='none' stroke={c} opacity='.45' /><rect x='14' y='3' width='52' height='26' rx='5' fill={c} opacity='.22' /><rect x='20' y='34' width='28' height='4' rx='2' fill={c} opacity='.7' /><rect x='20' y='41' width='38' height='3' rx='1.5' fill={c} opacity='.3' /><rect x='46' y='46' width='16' height='5' rx='2.5' fill={c} opacity='.7' /></>)}
      {model === 'overlay' && (<><rect x='14' y='3' width='52' height='50' rx='5' fill={c} opacity='.25' /><rect x='14' y='27' width='52' height='26' rx='5' fill={c} opacity='.55' /><rect x='20' y='37' width='28' height='4' rx='2' fill='#fff' /><rect x='20' y='44' width='20' height='3' rx='1.5' fill='#fff' opacity='.7' /></>)}
      {model === 'row' && (<><rect x='4' y='10' width='72' height='36' rx='5' fill='none' stroke={c} opacity='.45' /><rect x='4' y='10' width='28' height='36' rx='5' fill={c} opacity='.22' /><rect x='38' y='17' width='28' height='4' rx='2' fill={c} opacity='.7' /><rect x='38' y='25' width='32' height='3' rx='1.5' fill={c} opacity='.3' /><rect x='38' y='36' width='16' height='5' rx='2.5' fill={c} opacity='.7' /></>)}
      {model === 'minimal' && (<><rect x='18' y='3' width='44' height='34' rx='6' fill={c} opacity='.22' /><rect x='18' y='42' width='26' height='4' rx='2' fill={c} opacity='.7' /><rect x='18' y='49' width='18' height='3' rx='1.5' fill={c} opacity='.3' /></>)}
    </svg>
  );
}

export default function BrandPage() {
  const t = useT('admin');
  const locale = useLocale();
  const [data, setData] = useState(null);
  const [orig, setOrig] = useState(null);
  const [rest, setRest] = useState(null); // resto de ajustes (contacto, textos legales): no se tocan
  const [status, setStatus] = useState('loading');
  const [saving, setSaving] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const { houses, fetchAllHouses } = useHouses();
  const [orderIds, setOrderIds] = useState(null); // orden manual de las villas (ids)
  const [dragId, setDragId] = useState(null);
  const [secLang, setSecLang] = useState('es'); // idioma de los textos de las secciones

  const load = async () => {
    setStatus('loading');
    try {
      const res = await getAllSettingsRequest();
      const b = { ...clone(EMPTY), ...res.data.brand, slogan: { ...EMPTY.slogan, ...res.data.brand?.slogan }, hero: { ...clone(EMPTY.hero), ...res.data.brand?.hero, title: { ...EMPTY.hero.title, ...res.data.brand?.hero?.title } }, theme: { ...EMPTY.theme, ...res.data.brand?.theme }, cards: { ...clone(EMPTY.cards), ...res.data.brand?.cards, show: { ...EMPTY.cards.show, ...res.data.brand?.cards?.show } }, home: mergeHomeData(res.data.brand?.home) };
      setData(b); setOrig(clone(b)); setRest(true); setStatus('ready');
    } catch (e) {
      setStatus('error');
    }
  };
  useEffect(() => { load(); }, []);

  // Orden manual: lista base (la guardada) y la editada
  const baseOrder = useMemo(() => sortHouses(houses, 'manual').map((h) => String(h._id)), [houses]);
  const curOrder = orderIds || baseOrder;
  const orderDirty = (data?.cards?.sort === 'manual') && JSON.stringify(curOrder) !== JSON.stringify(baseOrder);
  const dirty = useMemo(() => (!!data && JSON.stringify(data) !== JSON.stringify(orig)) || orderDirty, [data, orig, orderDirty]);
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const brand = useMemo(() => mergeBrand(data || EMPTY), [data]);
  useFontsPreview(brand.theme);

  const set = (path, value) => setData((d) => {
    const n = clone(d);
    const keys = path.split('.');
    let node = n;
    keys.slice(0, -1).forEach((k) => { node = node[k]; });
    node[keys[keys.length - 1]] = value;
    return n;
  });

  const save = async () => {
    setSaving(true);
    try {
      await saveSettingsRequest({ brand: data });
      if (orderDirty) {
        await saveHouseOrderRequest(curOrder);
        await fetchAllHouses?.({ silent: true });
        setOrderIds(null);
      }
      await load();
      toast.success(t('brand.saved'));
    } catch (e) {
      toast.error(e?.response?.data?.message || t('brand.saveError'));
    } finally {
      setSaving(false);
    }
  };

  if (status === 'loading') return <p className='a-muted'>{t('common.loading')}</p>;
  if (status === 'error') {
    return (
      <div className='a-card' style={{ padding: 20 }}>
        <p>{t('brand.loadError')}</p>
        <button type='button' className='a-btn' onClick={load}>{t('settings.retry')}</button>
      </div>
    );
  }

  const cd = data.cards;
  const cardsView = brand.cards;
  const showOn = (k) => (cd.show[k] ?? DEFAULT_CARDS.show[k]);
  const byId = Object.fromEntries(houses.map((h) => [String(h._id), h]));
  const moveOrder = (from, to) => {
    if (to < 0 || to >= curOrder.length || from === to) return;
    const n = [...curOrder];
    const [x] = n.splice(from, 1);
    n.splice(to, 0, x);
    setOrderIds(n);
  };
  const onDropOn = (to) => {
    if (dragId == null) return;
    moveOrder(curOrder.indexOf(dragId), to);
    setDragId(null);
  };
  const th = data.theme;
  const pal = resolvePalette(brand.theme);
  const ratio = contrastRatio(pal.brand, '#ffffff');
  const colorField = (key, label, auto) => {
    const shown = th[key] || auto;
    return (
      <Field id={`br-${key}`} label={label}>
        <div className='a-color'>
          <input type='color' aria-label={label} value={HEX.test(shown) ? shown : '#000000'} onChange={(e) => set(`theme.${key}`, e.target.value)} />
          <input id={`br-${key}`} type='text' value={th[key]} placeholder={auto} maxLength={7} onChange={(e) => set(`theme.${key}`, e.target.value.trim())} />
          {key !== 'brand' && th[key] && <button type='button' className='a-btn' onClick={() => set(`theme.${key}`, '')}>{t('brand.theme.auto')}</button>}
        </div>
      </Field>
    );
  };
  const fontOpt = (list, key, label) => (
    <Field id={`br-${key}`} label={label}>
      <select id={`br-${key}`} value={th[key]} onChange={(e) => set(`theme.${key}`, e.target.value)} style={{ fontFamily: FONT_META[th[key] || DEFAULT_THEME[key]]?.stack }}>
        <option value=''>{t('brand.theme.defaultOption', { name: DEFAULT_THEME[key] })}</option>
        {list.filter((f) => f !== DEFAULT_THEME[key]).map((f) => <option key={f} value={f} style={{ fontFamily: FONT_META[f].stack }}>{f}</option>)}
      </select>
    </Field>
  );

  return (
    <div className='a-bnd'>
      <div className='a-bnd-main'>
        <Section title={t('brand.identity.title')} hint={t('brand.identity.hint')}>
          <Field id='br-name' className='mb-4' label={t('brand.identity.name')} hint={t('brand.identity.nameHint')}>
            <input id='br-name' type='text' maxLength={60} value={data.name} placeholder={DEFAULT_BRAND.name} onChange={(e) => set('name', e.target.value)} />
          </Field>
          <div className='a-cols'>
            {LANGS.map((l) => (
              <Field key={l} id={`br-slogan-${l}`} label={`${t('brand.identity.slogan')} (${l.toUpperCase()})`}>
                <input id={`br-slogan-${l}`} type='text' maxLength={120} value={data.slogan[l]} onChange={(e) => set(`slogan.${l}`, e.target.value)} />
              </Field>
            ))}
          </div>
          <div className='a-cols'>
            <Field label={t('brand.identity.logoLight')} hint={t('brand.identity.logoLightHint')}>
              <BrandImageUpload kind='logoLight' dark value={data.logoLight} defaultSrc={DEFAULT_BRAND.logoLight} onChange={(v) => set('logoLight', v)} accept='image/png,image/jpeg,image/webp,image/svg+xml,image/gif' />
            </Field>
            <Field label={t('brand.identity.logoDark')} hint={t('brand.identity.logoDarkHint')}>
              <BrandImageUpload kind='logoDark' value={data.logoDark} defaultSrc={DEFAULT_BRAND.logoDark} onChange={(v) => set('logoDark', v)} accept='image/png,image/jpeg,image/webp,image/svg+xml,image/gif' />
            </Field>
          </div>
          <div className='a-cols'>
            <Field label={t('brand.identity.favicon')} hint={t('brand.identity.faviconHint')}>
              <BrandImageUpload kind='favicon' value={data.favicon} onChange={(v) => set('favicon', v)} accept='image/png,image/jpeg,image/webp,image/svg+xml,image/gif,image/x-icon,.ico' />
            </Field>
            <Field label={t('brand.identity.og')} hint={t('brand.identity.ogHint')}>
              <BrandImageUpload kind='ogImage' value={data.ogImage} defaultSrc={DEFAULT_BRAND.ogImage} onChange={(v) => set('ogImage', v)} accept='image/png,image/jpeg,image/webp' />
            </Field>
          </div>
        </Section>

        <Section title={t('brand.home.title')} hint={t('brand.home.hint')}>
          <Field className='mb-4' label={t('brand.home.image')} hint={t('brand.home.imageHint')}>
            <BrandImageUpload kind='hero' value={data.hero.image} defaultSrc={DEFAULT_BRAND.hero.image} onChange={(v) => set('hero.image', v)} accept='image/png,image/jpeg,image/webp' />
          </Field>
          <div className='a-cols'>
            {LANGS.map((l) => (
              <Field key={l} id={`br-ht-${l}`} label={`${t('brand.home.heroTitle')} (${l.toUpperCase()})`}>
                <input id={`br-ht-${l}`} type='text' maxLength={120} value={data.hero.title[l]} placeholder={brand.isCustomName ? brand.name : ''} onChange={(e) => set(`hero.title.${l}`, e.target.value)} />
              </Field>
            ))}
          </div>
          <p className='a-muted' style={{ fontSize: 12.5 }}>{t('brand.home.titleNote')}</p>
          <div className='a-cols'>
            <Field id='br-overlay' label={t('brand.home.overlay', { n: data.hero.overlay ?? 65 })} hint={t('brand.home.overlayHint')}>
              <div className='a-color'>
                <input id='br-overlay' type='range' min={0} max={80} step={5} value={data.hero.overlay ?? 65} onChange={(e) => set('hero.overlay', Number(e.target.value))} />
                {data.hero.overlay !== null && <button type='button' className='a-btn' onClick={() => set('hero.overlay', null)}>{t('brand.theme.auto')}</button>}
              </div>
            </Field>
            <Field label={t('brand.home.height')}>
              <Seg value={data.hero.height || 'standard'} options={HERO_HEIGHT} label={t('brand.home.height')} render={(o) => t(`brand.opt.height.${o}`)} onChange={(v) => set('hero.height', v === 'standard' ? '' : v)} />
            </Field>
          </div>
        </Section>

        <Section title={t('brand.sections.title')} hint={t('brand.sections.hint')}>
          <Field label={t('brand.sections.lang')} className='mb-4'>
            <Seg value={secLang} options={LANGS} label={t('brand.sections.lang')} render={(l) => l.toUpperCase()} onChange={setSecLang} />
          </Field>
          {[['why', 'brand.sections.why'], ['dest', 'brand.sections.dest'], ['cta', 'brand.sections.cta']].map(([sec, label]) => (
            <fieldset key={sec} className='a-sec-box' style={{ border: '1px solid var(--a-line, #e3eaee)', borderRadius: 12, padding: '12px 14px', margin: '0 0 14px' }}>
              <legend style={{ padding: '0 6px', fontWeight: 700 }}>{t(label)}</legend>
              <label className='a-toggle' style={{ marginBottom: 10 }}>
                <input type='checkbox' className='a-switch' checked={data.home[sec].enabled ?? true} onChange={(e) => set(`home.${sec}.enabled`, e.target.checked)} />
                <span>{t('brand.sections.show')}</span>
              </label>
              <Field id={`br-${sec}-title`} className='mb-3' label={`${t('brand.sections.titleField')} (${secLang.toUpperCase()})`}>
                <input id={`br-${sec}-title`} type='text' maxLength={120} value={data.home[sec].title[secLang]} placeholder={t('brand.sections.default')} onChange={(e) => set(`home.${sec}.title.${secLang}`, e.target.value)} />
              </Field>
              {sec === 'cta' && (
                <Field id='br-cta-text' label={`${t('brand.sections.textField')} (${secLang.toUpperCase()})`} hint={t('brand.sections.ctaNote')}>
                  <input id='br-cta-text' type='text' maxLength={240} value={data.home.cta.text[secLang]} placeholder={t('brand.sections.default')} onChange={(e) => set(`home.cta.text.${secLang}`, e.target.value)} />
                </Field>
              )}
              {sec === 'dest' && <p className='a-muted' style={{ fontSize: 12.5 }}>{t('brand.sections.destNote')}</p>}
              {sec === 'why' && data.home.why.items.map((it, i) => (
                <div key={i} className='a-cols'>
                  <Field id={`br-why-${i}-t`} label={`${t('brand.sections.itemTitle', { n: i + 1 })} (${secLang.toUpperCase()})`}>
                    <input id={`br-why-${i}-t`} type='text' maxLength={80} value={it.title[secLang]} placeholder={t('brand.sections.default')} onChange={(e) => set(`home.why.items.${i}.title.${secLang}`, e.target.value)} />
                  </Field>
                  <Field id={`br-why-${i}-x`} label={`${t('brand.sections.itemText', { n: i + 1 })} (${secLang.toUpperCase()})`}>
                    <input id={`br-why-${i}-x`} type='text' maxLength={220} value={it.text[secLang]} placeholder={t('brand.sections.default')} onChange={(e) => set(`home.why.items.${i}.text.${secLang}`, e.target.value)} />
                  </Field>
                </div>
              ))}
            </fieldset>
          ))}
        </Section>

        <Section title={t('brand.theme.title')} hint={t('brand.theme.hint')}>
          <div className='a-pal'>
            {PALETTES.map((p) => (
              <button key={p.id} type='button' title={t(`brand.pal.${p.id}`)} aria-label={t(`brand.pal.${p.id}`)} className={pal.brand === p.brand ? 'on' : ''} style={{ background: p.brand }}
                onClick={() => setData((d) => ({ ...d, theme: { ...d.theme, brand: p.brand === DEFAULT_THEME.brand ? '' : p.brand, brandDark: '', brandSoft: '' } }))} />
            ))}
          </div>
          <div className='a-cols3'>
            {colorField('brand', t('brand.theme.main'), DEFAULT_THEME.brand)}
            {colorField('brandDark', t('brand.theme.dark'), pal.brandDark)}
            {colorField('brandSoft', t('brand.theme.soft'), pal.brandSoft)}
          </div>
          <div className='a-cols'>
            {colorField('accent', t('brand.theme.accent'), DEFAULT_THEME.accent)}
            {colorField('sand', t('brand.theme.sand'), pal.sand)}
          </div>
          <p className='a-muted' style={{ fontSize: 12.5 }}>{t('brand.theme.accentHint')}</p>
          <p style={{ fontSize: 12.5 }}>
            <span className={`a-chip ${ratio >= 4.5 ? 'ok' : 'warn'}`}>{ratio >= 4.5 ? t('brand.theme.contrastOk', { r: ratio.toFixed(1) }) : t('brand.theme.contrastLow', { r: ratio.toFixed(1) })}</span>
          </p>
          <div className='a-cols3'>
            {fontOpt(FONTS_HEADING, 'fontHeading', t('brand.theme.fontHeading'))}
            {fontOpt(FONTS_BODY, 'fontBody', t('brand.theme.fontBody'))}
            {fontOpt(FONTS_SCRIPT, 'fontScript', t('brand.theme.fontScript'))}
          </div>
        </Section>

        <Section title={t('brand.shape.title')} hint={t('brand.shape.hint')}>
          <div className='a-cols'>
            <Field label={t('brand.shape.radius')}>
              <Seg value={th.radius || 'soft'} options={RADIUS} label={t('brand.shape.radius')} render={(o) => t(`brand.opt.radius.${o}`)} onChange={(v) => set('theme.radius', v === 'soft' ? '' : v)} />
            </Field>
            <Field label={t('brand.shape.shadow')}>
              <Seg value={th.shadow || 'soft'} options={SHADOW} label={t('brand.shape.shadow')} render={(o) => t(`brand.opt.shadow.${o}`)} onChange={(v) => set('theme.shadow', v === 'soft' ? '' : v)} />
            </Field>
          </div>
        </Section>

        <Section title={t('brand.cards.title')} hint={t('brand.cards.hint')}>
          <Field label={t('brand.cards.model')}>
            <div className='a-models' role='radiogroup' aria-label={t('brand.cards.model')}>
              {CARD_MODEL.map((m) => (
                <button key={m} type='button' role='radio' aria-checked={cardsView.model === m} className={`a-model ${cardsView.model === m ? 'on' : ''}`} onClick={() => set('cards.model', m === 'classic' ? '' : m)}>
                  <ModelIcon model={m} />
                  <b>{t(`brand.cards.m.${m}.name`)}</b>
                  <span>{t(`brand.cards.m.${m}.desc`)}</span>
                </button>
              ))}
            </div>
          </Field>
          <Field label={t('brand.cards.info')} hint={t('brand.cards.infoHint')}>
            <div className='a-cols3'>
              {CARD_SHOW.map((k) => (
                <label key={k} className='a-toggle'>
                  <input type='checkbox' className='a-switch' checked={!!showOn(k)} onChange={(e) => set(`cards.show.${k}`, e.target.checked)} />
                  <span>{t(`brand.cards.show.${k}`)}</span>
                </label>
              ))}
            </div>
          </Field>
          <div className='a-cols'>
            <Field label={t('brand.shape.cardImage')}>
              <Seg value={th.cardImage || MODEL_RATIO[cardsView.model]} options={CARD_IMAGE} label={t('brand.shape.cardImage')} render={(o) => t(`brand.opt.image.${o}`)} onChange={(v) => set('theme.cardImage', v)} />
            </Field>
            <Field label={t('brand.shape.cardStyle')}>
              <Seg value={th.cardStyle || 'shadow'} options={CARD_STYLE} label={t('brand.shape.cardStyle')} render={(o) => t(`brand.opt.card.${o}`)} onChange={(v) => set('theme.cardStyle', v === 'shadow' ? '' : v)} />
            </Field>
          </div>
          <div className='a-cols'>
            <Field label={t('brand.cards.hover')}>
              <Seg value={cardsView.hover} options={CARD_HOVER} label={t('brand.cards.hover')} render={(o) => t(`brand.cards.h.${o}`)} onChange={(v) => set('cards.hover', v === 'lift' ? '' : v)} />
            </Field>
            <Field label={t('brand.cards.photos')}>
              <Seg value={cardsView.photos} options={CARD_PHOTOS} label={t('brand.cards.photos')} render={(o) => t(`brand.cards.p.${o}`)} onChange={(v) => set('cards.photos', v === 'single' ? '' : v)} />
            </Field>
          </div>
          <div className='a-cols'>
            <Field label={t('brand.shape.cols')} hint={cardsView.model === 'row' ? t('brand.cards.rowCols') : t('brand.shape.colsHint')}>
              <Seg value={th.gridCols ?? 'auto'} options={['auto', ...GRID_COLS]} label={t('brand.shape.cols')} render={(o) => (o === 'auto' ? t('brand.shape.colsAuto') : o)} onChange={(v) => set('theme.gridCols', v === 'auto' ? null : v)} />
            </Field>
            <Field label={t('brand.cards.perPage')} hint={t('brand.cards.perPageHint')}>
              <Seg value={cd.perPage ?? 'all'} options={[...PER_PAGE, 'all']} label={t('brand.cards.perPage')} render={(o) => (o === 'all' ? t('brand.cards.all') : o)} onChange={(v) => set('cards.perPage', v === 'all' ? null : v)} />
            </Field>
          </div>
          <Field label={t('brand.cards.sort')}>
            <Seg value={cardsView.sort} options={HOME_SORT} label={t('brand.cards.sort')} render={(o) => t(`brand.cards.s.${o}`)} onChange={(v) => set('cards.sort', v === 'created' ? '' : v)} />
          </Field>
          {cardsView.sort === 'manual' && (
            <div className='a-order'>
              <p className='a-muted' style={{ fontSize: 12.5, margin: '0 0 8px' }}>{t('brand.cards.orderHint')}</p>
              {curOrder.length === 0 ? <p className='a-muted'>{t('brand.cards.orderEmpty')}</p> : (
                <ol className='a-order-list'>
                  {curOrder.map((id, i) => {
                    const h = byId[id];
                    if (!h) return null;
                    return (
                      <li
                        key={id}
                        draggable
                        className={dragId === id ? 'drag' : ''}
                        onDragStart={() => setDragId(id)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => onDropOn(i)}
                        onDragEnd={() => setDragId(null)}>
                        <span className='a-order-n'>{i + 1}</span>
                        <img src={h.images?.[0]} alt='' />
                        <span className='a-order-t'>{h.title}</span>
                        <button type='button' className='a-btn' aria-label={t('brand.cards.up')} disabled={i === 0} onClick={() => moveOrder(i, i - 1)}>↑</button>
                        <button type='button' className='a-btn' aria-label={t('brand.cards.down')} disabled={i === curOrder.length - 1} onClick={() => moveOrder(i, i + 1)}>↓</button>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          )}
        </Section>

        <Section title={t('brand.reset.title')} hint={t('brand.reset.hint')}>
          {!confirmReset ? (
            <button type='button' className='a-btn' onClick={() => setConfirmReset(true)}>{t('brand.reset.button')}</button>
          ) : (
            <span className='a-set-confirm'>
              {t('brand.reset.confirm')}
              <button type='button' className='a-btn d' onClick={() => { setData(clone(EMPTY)); setOrderIds(null); setConfirmReset(false); }}>{t('brand.reset.yes')}</button>
              <button type='button' className='a-btn' onClick={() => setConfirmReset(false)}>{t('common.cancel')}</button>
            </span>
          )}
        </Section>

        <p className='a-muted' style={{ fontSize: 12.5 }}>{t('brand.note')}</p>
      </div>

      <aside className='a-bnd-side'>
        <div className='a-bnd-sticky'>
          <div className='a-st' style={{ marginBottom: 8 }}>{t('brand.preview.title')}</div>
          <BrandPreview brand={brand} locale={locale} houses={sortHouses(orderDirty ? curOrder.map((id) => byId[id]).filter(Boolean) : houses, brand.cards.sort, locale)} />
          <p className='a-muted' style={{ fontSize: 12, marginTop: 8 }}>{t('brand.preview.note')}</p>
        </div>
      </aside>

      <div className='a-savebar a-bnd-save'>
        <span className='a-muted'>{dirty ? t('settings.unsaved') : t('settings.upToDate')}</span>
        <div className='a-sp' />
        <button type='button' className='a-btn' disabled={!dirty || saving} onClick={() => { setData(clone(orig)); setOrderIds(null); }}>{t('settings.discard')}</button>
        <button type='button' className='a-btn p' disabled={!dirty || saving} onClick={save}>{saving ? t('settings.saving') : t('settings.save')}</button>
      </div>
    </div>
  );
}
