'use client';

import { useState } from 'react';
import { useT } from '@/i18n/client';

export const TRANSLATION_LANGS = [
  { code: 'en', label: 'EN' },
  { code: 'fr', label: 'FR' },
  { code: 'de', label: 'DE' },
];

// Campos del modelo; la etiqueta se traduce con t(`eq.${name}`)
export const EQUIPMENT = [
  'picina', 'wifi', 'acc', 'bbq', 'jardin', 'terraza', 'parking', 'garage',
  'chimenea', 'calefaccion', 'tvSatelite', 'cinema', 'mascotas', 'lavadora', 'plancha', 'cocina',
  'frigorifico', 'lavavajillas', 'microondas', 'horno', 'cafetera', 'tostadora', 'hervidor',
];

export const Field = ({ id, label, error, hint, children, className = '' }) => {
  const t = useT('admin');
  return (
  <div className={className}>
    <label htmlFor={id} style={{ display: 'block', marginBottom: 6 }}>{label}</label>
    {children}
    {hint && <div className='a-muted' style={{ fontSize: 12, marginTop: 4 }}>{hint}</div>}
    {error && <div style={{ color: 'var(--a-bad)', fontSize: 12, marginTop: 4 }}>{t('common.fieldRequired')}</div>}
  </div>
  );
};

export const Section = ({ title, hint, children, right }) => (
  <section className='a-sect'>
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <h3 className='a-st' style={{ flex: 1 }}>{title}</h3>
      {right}
    </div>
    {hint && <p className='a-sh'>{hint}</p>}
    {children}
  </section>
);

const Toggle = ({ name, label, register }) => (
  <label className='a-toggle' htmlFor={`eq-${name}`}>
    <span>{label}</span>
    <input id={`eq-${name}`} type='checkbox' className='a-switch' {...register(name)} />
  </label>
);

const full = { width: '100%', display: 'block' };

/**
 * Disposicion comun (crear y editar propiedad): dos columnas.
 * Izquierda: informacion, descripcion/idiomas, equipamiento, fotos. Derecha: precios, ubicacion, calendario.
 * `photos` y `calendar` son nodos que aporta cada pantalla.
 */
export const PropertyFormLayout = ({
  register, errors, owner, setOwner, allClients, photos, calendar, submitLabel, onCancel, error = '', busyText = '',
}) => {
  const t = useT('admin');
  const [trLang, setTrLang] = useState('en');
  const num = { required: true, valueAsNumber: true };
  return (
    <>
      <div className='a-page a-form-split'>
        <div>
          <Section title={t('pf.general.title')} hint={t('pf.general.hint')}>
            <div className='a-cols'>
              <Field id='title' label={t('pf.title')} error={errors.title} className='a-span2'>
                <input id='title' type='text' style={full} {...register('title', { required: true })} />
              </Field>
              <Field id='owner' label={t('pf.owner')}>
                <select id='owner' style={full} value={owner || ''} onChange={(e) => setOwner(e.target.value)}>
                  <option value=''>{t('pf.ownerSelect')}</option>
                  {(allClients || []).map((c) => (
                    <option key={c._id} value={c._id}>{c.name} {c.surname} · {c.email}</option>
                  ))}
                </select>
              </Field>
              <Field id='mts2' label={t('pf.area')}>
                <input id='mts2' type='text' placeholder='100' style={full} {...register('mts2')} />
              </Field>
            </div>
            <div className='a-cols3' style={{ marginTop: 14 }}>
              <Field id='habitaciones' label={t('pf.bedrooms')} error={errors.habitaciones}>
                <input id='habitaciones' type='number' min='0' style={full} {...register('habitaciones', num)} />
              </Field>
              <Field id='huespedes' label={t('pf.guests')} error={errors.huespedes}>
                <input id='huespedes' type='number' min='0' style={full} {...register('huespedes', num)} />
              </Field>
              <Field id='toilet' label={t('pf.bathrooms')} error={errors.toilet}>
                <input id='toilet' type='number' min='0' style={full} {...register('toilet', num)} />
              </Field>
            </div>
          </Section>

          <Section title={t('pf.desc.title')} hint={t('pf.desc.hint')}>
            <Field id='shortDescription' label={t('pf.shortEs')} error={errors.shortDescription}>
              <textarea id='shortDescription' rows={2} placeholder={t('pf.shortPh')} style={full} {...register('shortDescription', { required: true })} />
            </Field>
            <Field id='description' label={t('pf.descEs')} error={errors.description} className='a-mt'>
              <textarea id='description' rows={5} placeholder={t('pf.descPh')} style={full} {...register('description', { required: true })} />
            </Field>
            <div className='a-mt' style={{ borderTop: '1px solid var(--a-line)', paddingTop: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <b style={{ fontSize: 14 }}>{t('pf.translations')}</b>
                <div className='a-seg' role='tablist' aria-label={t('pf.translationLang')}>
                  {TRANSLATION_LANGS.map(({ code, label }) => (
                    <button key={code} type='button' role='tab' aria-selected={trLang === code} className={trLang === code ? 'on' : ''} onClick={() => setTrLang(code)}>{label}</button>
                  ))}
                </div>
              </div>
              {TRANSLATION_LANGS.map(({ code }) => (
                <div key={code} role='tabpanel' hidden={trLang !== code} style={{ display: trLang === code ? 'grid' : 'none', gap: 12 }}>
                  <Field id={`tr-${code}-title`} label={t('pf.title')}>
                    <input id={`tr-${code}-title`} type='text' style={full} {...register(`translations.${code}.title`)} />
                  </Field>
                  <Field id={`tr-${code}-shortDescription`} label={t('pf.short')}>
                    <textarea id={`tr-${code}-shortDescription`} rows={2} style={full} {...register(`translations.${code}.shortDescription`)} />
                  </Field>
                  <Field id={`tr-${code}-description`} label={t('pf.desc.title')}>
                    <textarea id={`tr-${code}-description`} rows={5} style={full} {...register(`translations.${code}.description`)} />
                  </Field>
                </div>
              ))}
            </div>
          </Section>

          <Section title={t('pf.equip.title')} hint={t('pf.equip.hint')}>
            <div className='a-equip'>
              {EQUIPMENT.map((name) => <Toggle key={name} name={name} label={t(`eq.${name}`)} register={register} />)}
            </div>
          </Section>

          <Section title={t('pf.photos.title')} hint={t('pf.photos.hint')}>
            {photos}
          </Section>
        </div>

        <div>
          <Section title={t('pf.prices.title')} hint={t('pf.prices.hint')}>
            <div style={{ display: 'grid', gap: 12 }}>
              <Field id='priceLow' label={t('pf.priceLow')} error={errors.priceLow}>
                <input id='priceLow' type='number' min='0' style={full} {...register('priceLow', num)} />
              </Field>
              <Field id='priceMedium' label={t('pf.priceMedium')} error={errors.priceMedium}>
                <input id='priceMedium' type='number' min='0' style={full} {...register('priceMedium', num)} />
              </Field>
              <Field id='priceHigh' label={t('pf.priceHigh')} error={errors.priceHigh}>
                <input id='priceHigh' type='number' min='0' style={full} {...register('priceHigh', num)} />
              </Field>
              <Field id='priceMonth' label={t('pf.priceMonth')} error={errors.priceMonth}>
                <input id='priceMonth' type='number' min='0' style={full}
                  {...register('priceMonth', { setValueAs: (v) => (v === '' || v == null || Number.isNaN(Number(v)) ? undefined : Number(v)) })} />
              </Field>
            </div>
          </Section>

          <Section title={t('pf.location.title')}>
            <div className='a-cols'>
              <Field id='latitude' label={t('pf.latitude')} error={errors.latitude}>
                <input id='latitude' type='text' placeholder='38.6345' style={full} {...register('latitude', { required: true })} />
              </Field>
              <Field id='longitude' label={t('pf.longitude')} error={errors.longitude}>
                <input id='longitude' type='text' placeholder='0.0556' style={full} {...register('longitude', { required: true })} />
              </Field>
            </div>
            <div style={{ display: 'grid', gap: 12, marginTop: 14 }}>
              <Field id='disPlaya' label={t('pf.disBeach')} error={errors.disPlaya}>
                <input id='disPlaya' type='text' placeholder={t('pf.distPh')} style={full} {...register('disPlaya', { required: true })} />
              </Field>
              <Field id='disCentro' label={t('pf.disCenter')} error={errors.disCentro}>
                <input id='disCentro' type='text' placeholder={t('pf.distPh')} style={full} {...register('disCentro', { required: true })} />
              </Field>
              <Field id='disSuper' label={t('pf.disSuper')} error={errors.disSuper}>
                <input id='disSuper' type='text' placeholder={t('pf.distPh')} style={full} {...register('disSuper', { required: true })} />
              </Field>
            </div>
          </Section>

          {calendar}
        </div>
      </div>

      <div className='a-savebar'>
        {error ? <span style={{ color: 'var(--a-bad)', fontWeight: 600 }} role='alert'>{error}</span> : <span className='a-muted'>{busyText || t('pf.savebar')}</span>}
        <div className='a-sp' />
        <button type='button' className='a-btn' onClick={onCancel}>{t('common.cancel')}</button>
        <button type='submit' className='a-btn p' disabled={!!busyText}>{submitLabel}</button>
      </div>
    </>
  );
};
