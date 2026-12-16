'use client';

import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from '@/lib/router';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { useHouses } from '../../context/houses-context';
import { useUser } from '../../context/user-context';
import { getDatesBetween, getSeason } from '../../utils/datehelper';
import { useT } from '@/i18n/client';
import { plural, useFmt } from './adminUi';

const field =
  'block w-full rounded-md border-0 py-1.5 px-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-gray-600 sm:text-sm';
const label = 'block text-sm font-medium leading-6 text-gray-900';

const toDate = (s) => new Date(`${s}T00:00:00`);

const Check = ({ id, children, checked, onChange }) => (
  <label htmlFor={id} className='flex items-center gap-2 text-sm text-gray-800'>
    <input id={id} type='checkbox' checked={checked} onChange={(e) => onChange(e.target.checked)} />
    {children}
  </label>
);

// Backoffice: crea una reserva (y el cliente si hace falta) SIN enviar ningun correo.
const NewBookingForm = () => {
  const t = useT('admin');
  const f = useFmt();
  const navigate = useNavigate();
  const { houses, createReservationBackoffice } = useHouses();
  const { allClients = [] } = useUser();

  const [houseId, setHouseId] = useState('');
  const [checkIn, setCheckIn] = useState(null);
  const [checkOut, setCheckOut] = useState(null);
  const [guests, setGuests] = useState(2);
  const [totalPrice, setTotalPrice] = useState('');
  const [priceTouched, setPriceTouched] = useState(false);
  const [extras, setExtras] = useState({ needSheets: false, needTowels: false, needBabyBed: false });
  const [accepted, setAccepted] = useState(true);
  const [pagado, setPagado] = useState(false);
  const [comentarios, setComentarios] = useState('');

  const [clientMode, setClientMode] = useState('existing'); // 'existing' | 'new'
  const [clientFilter, setClientFilter] = useState('');
  const [userId, setUserId] = useState('');
  const [newUser, setNewUser] = useState({ name: '', surname: '', email: '', phone: '' });
  const [phone, setPhone] = useState('');
  const [billing, setBilling] = useState({ address: '', city: '', postalCode: '', country: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const house = houses.find((h) => h._id === houseId);
  const busy = useMemo(() => house?.busyDays || [], [house]);
  const ci = checkIn ? format(checkIn, 'yyyy-MM-dd') : '';
  const co = checkOut ? format(checkOut, 'yyyy-MM-dd') : '';
  const nights = ci && co && co > ci ? getDatesBetween(ci, co) : [];
  const conflict = nights.filter((d) => busy.includes(d));

  // Precio sugerido (temporada x noches + extras); se puede editar a mano.
  const suggested = useMemo(() => {
    if (!house || nights.length === 0) return 0;
    const season = getSeason(ci, co);
    const nightly = season === 'alta' ? house.priceHigh : season === 'media' ? house.priceMedium : house.priceLow;
    let total = (Number(nightly) || 0) * nights.length;
    const g = Number(guests) || 0;
    if (extras.needTowels) total += 5 * g;
    if (extras.needSheets) total += 10 * g;
    if (extras.needBabyBed) total += 30;
    return total;
  }, [house, ci, co, nights.length, guests, extras]);

  useEffect(() => {
    if (!priceTouched) setTotalPrice(suggested ? String(suggested) : '');
  }, [suggested, priceTouched]);

  const filteredClients = useMemo(() => {
    const q = clientFilter.trim().toLowerCase();
    return [...allClients]
      .filter((c) => !q || `${c.name} ${c.surname} ${c.email}`.toLowerCase().includes(q))
      .sort((a, b) => `${a.name} ${a.surname}`.localeCompare(`${b.name} ${b.surname}`))
      .slice(0, 200);
  }, [allClients, clientFilter]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!houseId) return setError(t('nb.err.house'));
    if (!ci || !co || nights.length === 0) return setError(t('nb.err.dates'));
    if (conflict.length) return setError(t('nb.err.overlap', { date: conflict[0] }));
    if (clientMode === 'existing' && !userId) return setError(t('nb.err.client'));
    if (clientMode === 'new' && !(newUser.name.trim() && newUser.surname.trim() && newUser.email.trim())) {
      return setError(t('nb.err.newClient'));
    }
    const payload = {
      houseId,
      checkIn: ci,
      checkOut: co,
      guests: Number(guests),
      totalPrice: Number(totalPrice || 0),
      comentarios,
      pagado,
      accepted,
      phone: (clientMode === 'new' ? newUser.phone : phone) || undefined,
      ...extras,
      ...billing,
      ...(clientMode === 'existing' ? { userId } : { user: newUser }),
    };
    setSaving(true);
    const result = await createReservationBackoffice(payload);
    setSaving(false);
    if (result.ok) {
      toast.success(result.data?.userCreated ? t('nb.toast.createdBoth') : t('nb.toast.created'));
      navigate('/admin-panel/bookings');
    } else {
      setError(result.message);
      toast.error(result.message);
    }
  };

  return (
    <form onSubmit={onSubmit} className='mx-auto w-full max-w-3xl space-y-6 p-4'>
      <div>
        <p className='mt-1 text-sm text-gray-600' dangerouslySetInnerHTML={{ __html: t('nb.intro') }} />
      </div>

      <section className='space-y-4 rounded-lg bg-white p-4 shadow ring-1 ring-black/5'>
        <h2 className='font-semibold text-gray-900'>{t('nb.s1')}</h2>
        <div>
          <label htmlFor='house' className={label}>{t('nb.property')}</label>
          <select id='house' className={field} value={houseId} onChange={(e) => { setHouseId(e.target.value); setCheckIn(null); setCheckOut(null); }}>
            <option value=''>{t('nb.pickProperty')}</option>
            {houses.map((h) => (
              <option key={h._id} value={h._id}>{h.title}</option>
            ))}
          </select>
        </div>
        <div className='grid gap-4 sm:grid-cols-3'>
          <div>
            <label className={label}>{t('nb.checkIn')}</label>
            <DatePicker
              className={field}
              selected={checkIn}
              onChange={(d) => { setCheckIn(d); if (checkOut && d && format(d, 'yyyy-MM-dd') >= co) setCheckOut(null); }}
              excludeDates={busy.map(toDate)}
              dateFormat='yyyy-MM-dd'
              placeholderText={t('nb.datePh')}
              disabled={!houseId}
            />
          </div>
          <div>
            <label className={label}>{t('nb.checkOut')}</label>
            <DatePicker
              className={field}
              selected={checkOut}
              onChange={setCheckOut}
              minDate={checkIn ? new Date(checkIn.getTime() + 86400000) : undefined}
              dateFormat='yyyy-MM-dd'
              placeholderText={t('nb.datePh')}
              disabled={!houseId}
            />
          </div>
          <div>
            <label htmlFor='guests' className={label}>{t('nb.guests')}</label>
            <input id='guests' type='number' min={1} className={field} value={guests} onChange={(e) => setGuests(e.target.value)} />
          </div>
        </div>
        {nights.length > 0 && (
          <p className={`text-sm ${conflict.length ? 'text-red-600' : 'text-gray-600'}`}>
            {conflict.length ? t('nb.busyDates', { dates: conflict.join(', ') }) : plural(t, 'common.nights', nights.length)}
          </p>
        )}
      </section>

      <section className='space-y-4 rounded-lg bg-white p-4 shadow ring-1 ring-black/5'>
        <h2 className='font-semibold text-gray-900'>{t('nb.s2')}</h2>
        <div className='flex gap-4 text-sm'>
          <label className='flex items-center gap-2'>
            <input type='radio' name='clientMode' checked={clientMode === 'existing'} onChange={() => setClientMode('existing')} /> {t('nb.existing')}
          </label>
          <label className='flex items-center gap-2'>
            <input type='radio' name='clientMode' checked={clientMode === 'new'} onChange={() => setClientMode('new')} /> {t('nb.new')}
          </label>
        </div>
        {clientMode === 'existing' ? (
          <div className='space-y-2'>
            <input className={field} placeholder={t('nb.searchClient')} value={clientFilter} onChange={(e) => setClientFilter(e.target.value)} />
            <select className={field} size={6} value={userId} onChange={(e) => setUserId(e.target.value)} aria-label={t('nb.clientAria')}>
              {filteredClients.map((c) => (
                <option key={c._id} value={c._id}>{c.name} {c.surname} — {c.email}</option>
              ))}
            </select>
            <div>
              <label htmlFor='phone' className={label}>{t('nb.contactPhone')}</label>
              <input id='phone' type='tel' className={field} value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
          </div>
        ) : (
          <div className='grid gap-4 sm:grid-cols-2'>
            {[['name', t('nb.firstName')], ['surname', t('nb.lastName')], ['email', t('rd.email')], ['phone', t('rd.phone')]].map(([k, l]) => (
              <div key={k}>
                <label htmlFor={`nu-${k}`} className={label}>{l}</label>
                <input id={`nu-${k}`} type={k === 'email' ? 'email' : k === 'phone' ? 'tel' : 'text'} className={field} value={newUser[k]} onChange={(e) => setNewUser({ ...newUser, [k]: e.target.value })} />
              </div>
            ))}
            <p className='sm:col-span-2 text-xs text-gray-500'>
              {t('nb.newUserNote')}
            </p>
          </div>
        )}
      </section>

      <section className='space-y-4 rounded-lg bg-white p-4 shadow ring-1 ring-black/5'>
        <h2 className='font-semibold text-gray-900'>{t('nb.s3')}</h2>
        <div className='flex flex-wrap gap-4'>
          <Check id='sheets' checked={extras.needSheets} onChange={(v) => setExtras({ ...extras, needSheets: v })}>{t('nb.sheets')}</Check>
          <Check id='towels' checked={extras.needTowels} onChange={(v) => setExtras({ ...extras, needTowels: v })}>{t('nb.towels')}</Check>
          <Check id='cot' checked={extras.needBabyBed} onChange={(v) => setExtras({ ...extras, needBabyBed: v })}>{t('nb.cot')}</Check>
        </div>
        <div className='grid gap-4 sm:grid-cols-2'>
          <div>
            <label htmlFor='price' className={label}>{t('nb.totalPrice')}</label>
            <input id='price' type='number' min={0} step='0.01' className={field} value={totalPrice} onChange={(e) => { setTotalPrice(e.target.value); setPriceTouched(true); }} />
            <p className='mt-1 text-xs text-gray-500'>
              {t('nb.suggested', { price: suggested ? f.money(suggested) : '—' })}{' '}
              {priceTouched && suggested ? (
                <button type='button' className='underline' onClick={() => setPriceTouched(false)}>{t('nb.useSuggested')}</button>
              ) : null}
            </p>
          </div>
          <div className='flex flex-col justify-center gap-2'>
            <Check id='accepted' checked={accepted} onChange={setAccepted}>{t('nb.accepted')}</Check>
            <Check id='pagado' checked={pagado} onChange={setPagado}>{t('nb.paid')}</Check>
          </div>
        </div>
        <div>
          <label htmlFor='comments' className={label}>{t('nb.comments')}</label>
          <textarea id='comments' rows={3} className={field} value={comentarios} onChange={(e) => setComentarios(e.target.value)} />
        </div>
        <details className='text-sm'>
          <summary className='cursor-pointer font-medium text-gray-800'>{t('nb.billing')}</summary>
          <div className='mt-3 grid gap-4 sm:grid-cols-2'>
            {[['address', t('nb.address')], ['city', t('nb.city')], ['postalCode', t('nb.postalCode')], ['country', t('nb.country')]].map(([k, l]) => (
              <div key={k}>
                <label htmlFor={`b-${k}`} className={label}>{l}</label>
                <input id={`b-${k}`} className={field} value={billing[k]} onChange={(e) => setBilling({ ...billing, [k]: e.target.value })} />
              </div>
            ))}
          </div>
        </details>
      </section>

      {error && <p role='alert' className='rounded-md bg-red-50 px-4 py-3 text-sm text-red-700'>{error}</p>}

      <div className='flex justify-end gap-3'>
        <button type='button' onClick={() => navigate('/admin-panel/bookings')} className='rounded-md px-4 py-2 text-sm text-gray-700 ring-1 ring-gray-300 hover:bg-gray-50'>
          {t('common.cancel')}
        </button>
        <button type='submit' disabled={saving} className='rounded-md bg-gray-800 px-5 py-2 text-sm font-semibold text-white hover:bg-gray-700 disabled:opacity-60'>
          {saving ? t('nb.saving') : t('nb.create')}
        </button>
      </div>
    </form>
  );
};

export default NewBookingForm;
