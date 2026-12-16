'use client';

import { useMemo, useState } from 'react';
import DatePicker, { registerLocale } from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { es, enGB, fr, de } from 'date-fns/locale';
import { format } from 'date-fns';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { contactMeForm } from '../api/mail';
import Loader from './Loader';
import { useT, useLocale } from '@/i18n/client';

registerLocale('es', es);
registerLocale('en', enGB);
registerLocale('fr', fr);
registerLocale('de', de);
const displayDateFormat = { es: 'dd/MM/yyyy', en: 'dd/MM/yyyy', fr: 'dd/MM/yyyy', de: 'dd.MM.yyyy' };

const DAY = 86400000;
const ymd = (d) => format(d, 'yyyy-MM-dd');
const startOfToday = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };

const input =
  'block w-full rounded-xl border-0 bg-white px-4 py-3 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-brand sm:text-sm';

const Field = ({ id, label, error, children }) => (
  <div className='flex flex-col gap-1.5'>
    <label htmlFor={id} className='text-sm font-medium text-gray-800'>
      {label}
    </label>
    {children}
    {error && <span className='text-xs text-red-600'>{error}</span>}
  </div>
);

// Formulario de contacto (namespace "contact"). Se usa en /contact y en la ficha de cada propiedad.
// Si se pasa `house` ({ _id, title, busyDays }) se muestra un selector de rango de fechas (opcional)
// que impide elegir dias ocupados o rangos que contengan una reserva existente.
const ContactForm = ({ defaultMessage = '', idPrefix = 'contact', compact = false, house = null }) => {
  const t = useT('contact');
  const locale = useLocale();
  const [range, setRange] = useState([null, null]);
  const [startDate, endDate] = range;
  const busy = useMemo(() => new Set(house?.busyDays || []), [house]);

  // Las noches ocupadas van de entrada a salida (sin incluir el dia de salida).
  const rangeIsFree = (from, to) => {
    for (let d = new Date(from); d < to; d = new Date(d.getTime() + DAY)) {
      if (busy.has(ymd(d))) return false;
    }
    return true;
  };

  const filterDate = (date) => {
    if (date < startOfToday()) return false;
    // Con la entrada elegida y sin salida: solo se admite una salida posterior sin reservas por medio
    if (startDate && !endDate && date > startDate) return rangeIsFree(startDate, date);
    // En cualquier otro caso se elige una entrada: no puede ser una noche ocupada
    return !busy.has(ymd(date));
  };

  const onRangeChange = ([start, end]) => {
    if (start && end && !rangeIsFree(start, end)) {
      toast.error(t('form.datesConflict'));
      setRange([null, null]);
      return;
    }
    setRange([start, end]);
  };
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({ defaultValues: { description: defaultMessage } });

  const onSubmit = handleSubmit(async (data) => {
    setLoading(true);
    try {
      const payload = { ...data };
      if (house && startDate && endDate) {
        payload.houseId = house._id;
        payload.houseTitle = house.title;
        payload.checkIn = ymd(startDate);
        payload.checkOut = ymd(endDate);
      }
      const response = await contactMeForm(payload);
      toast.success(response.data.message);
      reset({ description: defaultMessage });
      setRange([null, null]);
    } catch (error) {
      toast.error(error?.response?.data?.message || t('form.sendError'));
      console.log(error);
    } finally {
      setLoading(false);
    }
  });

  const req = t('form.required');

  return (
    <>
      {loading && <Loader />}
      <form onSubmit={onSubmit} className={`grid gap-4 ${compact ? '' : 'sm:grid-cols-2'}`} noValidate>
        <Field id={`${idPrefix}-name`} label={t('form.name')} error={errors.name && req}>
          <input id={`${idPrefix}-name`} type='text' autoComplete='given-name' className={input} {...register('name', { required: true })} />
        </Field>
        <Field id={`${idPrefix}-surname`} label={t('form.surname')} error={errors.surname && req}>
          <input id={`${idPrefix}-surname`} type='text' autoComplete='family-name' className={input} {...register('surname', { required: true })} />
        </Field>
        <div className={compact ? '' : 'sm:col-span-2'}>
          <Field id={`${idPrefix}-email`} label={t('form.email')} error={errors.email && req}>
            <input id={`${idPrefix}-email`} type='email' autoComplete='email' className={input} {...register('email', { required: true })} />
          </Field>
        </div>
        {house && (
          <div className={compact ? '' : 'sm:col-span-2'}>
            <Field id={`${idPrefix}-dates`} label={t('form.dates')}>
              <DatePicker
                id={`${idPrefix}-dates`}
                selectsRange
                startDate={startDate}
                endDate={endDate}
                onChange={onRangeChange}
                filterDate={filterDate}
                minDate={startOfToday()}
                monthsShown={1}
                isClearable
                locale={locale}
                dateFormat={displayDateFormat[locale]}
                placeholderText={t('form.datesPlaceholder')}
                autoComplete='off'
                wrapperClassName='w-full'
                className={input}
              />
              <span className='text-xs text-gray-500'>{t('form.datesHint')}</span>
            </Field>
          </div>
        )}
        <div className={compact ? '' : 'sm:col-span-2'}>
          <Field id={`${idPrefix}-description`} label={t('form.description')} error={errors.description && req}>
            <textarea
              id={`${idPrefix}-description`}
              rows={compact ? 4 : 5}
              placeholder={t('form.descriptionPlaceholder')}
              className={input}
              {...register('description', { required: true })}
            />
          </Field>
        </div>
        <button
          type='submit'
          disabled={loading}
          className={`${compact ? '' : 'sm:col-span-2'} rounded-full bg-brand px-6 py-3 font-semibold text-white shadow-md transition hover:bg-brand-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-60`}>
          {t('form.submit')}
        </button>
      </form>
    </>
  );
};

export default ContactForm;
