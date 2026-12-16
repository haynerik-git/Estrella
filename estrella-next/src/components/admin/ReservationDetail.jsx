'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate, Link } from '@/lib/router';
import { useHouses } from '../../context/houses-context';
import { toast } from 'sonner';
import DatePicker, { registerLocale } from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { es, enGB, fr as frLocale, de as deLocale } from 'date-fns/locale';
import { format } from 'date-fns';
import { getDatesBetween, getSeason } from '../../utils/datehelper';
import { calculateTotalPrice } from '../../utils/pricehelper';
import { bookingStatus, colorFor, guestName, initials, nightsOf, plural, useFmt } from './adminUi';
import { useT, useLocale } from '@/i18n/client';

registerLocale('es', es);
registerLocale('en', enGB);
registerLocale('fr', frLocale);
registerLocale('de', deLocale);
const ymd = (d) => format(d, 'yyyy-MM-dd');

const ReservationDetail = () => {
  const t = useT('admin');
  const f = useFmt();
  const locale = useLocale();
  const longDate = (s) => f.long(s).replace(/\./g, '') || '—';
  const dateTime = (s) => f.dateTime(s) || '—';
  const { id } = useParams();
  const navigate = useNavigate();
  const { reservations, getReservationById, currentReservation, setCurrentReservation, editReservation, editReservationDates } = useHouses();
  const [showDates, setShowDates] = useState(false);
  const [newIn, setNewIn] = useState(null);
  const [newOut, setNewOut] = useState(null);
  const [confirmDeny, setConfirmDeny] = useState(false);
  const [busy, setBusy] = useState(false);

  // La reserva puede llegar despues del primer render (recarga directa de la pagina)
  useEffect(() => {
    if (currentReservation?._id === id) return;
    const found = (reservations || []).find((r) => r._id === id);
    if (found) setCurrentReservation(found);
    else getReservationById(id);
  }, [id, reservations]);

  const r = currentReservation?._id === id ? currentReservation : null;

  const info = useMemo(() => {
    if (!r) return null;
    const guests = Number(r.guests) || 0;
    const extras = [
      { key: 'towels', icon: '🛁', name: t('rd.towels'), on: !!r.needTowels, price: r.needTowels ? 5 * guests : 0, detail: `${guests} × 5 € = ${5 * guests} €` },
      { key: 'sheets', icon: '🛏', name: t('rd.sheets'), on: !!r.needSheets, price: r.needSheets ? 10 * guests : 0, detail: `${guests} × 10 € = ${10 * guests} €` },
      { key: 'baby', icon: '👶', name: t('rd.babyBed'), on: !!r.needBabyBed, price: r.needBabyBed ? 30 : 0, detail: '1 × 30 € = 30 €' },
    ];
    const extrasTotal = extras.reduce((a, e) => a + e.price, 0);
    const nights = nightsOf(r);
    const lodging = Math.max(0, Number(r.totalPrice || 0) - extrasTotal);
    let season = '';
    try { season = getSeason(r.checkIn, r.checkOut) || ''; } catch (e) { /* sin temporada */ }
    return { guests, extras, extrasTotal, nights, lodging, perNight: nights ? Math.round(lodging / nights) : 0, season };
  }, [r, locale]);

  if (!r) return <div className='a-card a-empty'>{t('rd.loading')}</div>;

  const st = bookingStatus(r);
  const registered = r.viajeros?.length || 0;
  const complete = info.guests > 0 && registered >= info.guests;
  const house = r.houseId || {};
  const user = r.userId || {};
  const pending = !r.accepted && !r.canceled;

  // Dias ocupados por OTRAS reservas (los de esta se pueden volver a elegir)
  const otherBusy = new Set((house.busyDays || []).filter((d) => !(r.busyDays || []).includes(d)));
  const rangeFree = (from, to) => {
    for (let d = new Date(from); d < to; d = new Date(d.getTime() + 86400000)) if (otherBusy.has(ymd(d))) return false;
    return true;
  };

  const run = async (data, okMsg, errMsg) => {
    setBusy(true);
    try {
      const response = await editReservation(data);
      if (response?.status === 200) {
        toast.success(okMsg);
        navigate('/admin-panel/bookings');
      } else toast.error(response?.data?.message || errMsg);
    } catch (e) {
      toast.error(e?.response?.data?.message || errMsg);
    } finally {
      setBusy(false);
    }
  };
  const accept = () => run({ _id: r._id, accepted: true, canceled: false }, r.canceled ? 'Reserva reactivada y confirmada' : t('rd.toast.accepted'), t('rd.toast.acceptError'));
  const deny = () => run({ _id: r._id, canceled: true, accepted: false }, t('rd.toast.rejected'), t('rd.toast.rejectError'));
  const pay = () => run({ _id: r._id, pagado: true }, t('rd.toast.paid'), t('rd.toast.paidError'));

  const openDates = () => {
    setNewIn(parseDay(r.checkIn));
    setNewOut(parseDay(r.checkOut));
    setShowDates(true);
  };
  const saveDates = async () => {
    if (!newIn || !newOut || newOut <= newIn) return toast.error(t('rd.toast.pickDates'));
    if (!rangeFree(newIn, newOut)) return toast.error(t('rd.toast.rangeTaken'));
    const checkIn = ymd(newIn), checkOut = ymd(newOut);
    const days = getDatesBetween(checkIn, checkOut);
    const totalPrice = calculateTotalPrice({
      start: checkIn, end: checkOut, priceHigh: house.priceHigh, priceMedium: house.priceMedium, priceLow: house.priceLow,
      days: days.length, guests: r.guests, needTowels: r.needTowels, needSheets: r.needSheets, needBabyBed: r.needBabyBed,
    });
    setBusy(true);
    try {
      const response = await editReservationDates({ _id: r._id, checkIn, checkOut, busyDays: days, oldBusyDays: r.busyDays, totalPrice });
      if (response?.status === 200) {
        toast.success(t('rd.toast.edited'));
        navigate('/admin-panel/bookings');
      } else toast.error(t('rd.toast.editError'));
    } catch (e) {
      toast.error(t('rd.toast.editError'));
    } finally {
      setBusy(false);
    }
  };

  const address = [user.address || r.address, [r.postalCode, r.city].filter(Boolean).join(' '), r.country].filter(Boolean).join(', ');

  return (
    <div className='a-page' style={{ maxWidth: 1280 }}>
      {pending && (
        <div className='a-banner'>
          <span style={{ fontSize: 20 }}>⏳</span>
          <div dangerouslySetInnerHTML={{ __html: t('rd.banner.pending') }} />
        </div>
      )}
      {pending && r.pagado && (
        <div className='a-banner'>
          <span style={{ fontSize: 20 }}>€</span>
          <div dangerouslySetInnerHTML={{ __html: t('rd.banner.paidPending') }} />
        </div>
      )}
      {r.canceled && (
        <div className='a-banner bad'>
          <span style={{ fontSize: 20 }}>✕</span>
          <div dangerouslySetInnerHTML={{ __html: `${t('rd.banner.canceled')} ${r.pagado ? t('rd.banner.canceledPaid') + ' ' : ''}${t('rd.banner.canceledReactivate')}` }} />
        </div>
      )}

      <div className='a-card' style={{ overflow: 'hidden' }}>
        <div className='a-hero'>
          <div className='a-av' style={{ background: colorFor(0) }}>{initials(user.name, user.surname)}</div>
          <div>
            <h2>{guestName(r, t('common.client'))}</h2>
            <div className='a-chips'>
              <span className={`a-chip ${st.tone}`}>{pending ? t('status.pendingLong') : t(`status.${st.key}`)}</span>
              <span className={`a-chip ${r.pagado ? (r.canceled ? 'warn' : 'ok') : 'bad'}`}>{r.pagado ? t('pay.paid') : t('pay.unpaid')}</span>
              <span className={`a-chip ${complete ? 'ok' : 'warn'}`}>{t('rd.travellers', { done: registered, total: info.guests })}</span>
            </div>
          </div>
          <div className='a-acts'>
            {pending && <button type='button' className='a-btn ok' disabled={busy} onClick={accept}>{t('rd.accept')}</button>}
            {r.canceled && <button type='button' className='a-btn ok' disabled={busy} onClick={accept}>{t('rd.reactivate')}</button>}
            {!r.canceled && <button type='button' className='a-btn bad' disabled={busy} onClick={() => setConfirmDeny(true)}>{t('rd.reject')}</button>}
            {!r.canceled && <button type='button' className='a-btn' disabled={busy} onClick={openDates}>{t('rd.editDates')}</button>}
            {!r.canceled && !r.pagado && <button type='button' className='a-btn' disabled={busy} onClick={pay}>{t('rd.markPaid')}</button>}
          </div>
        </div>
        {showDates && (
          <div className='a-editdates'>
            <div>
              <label>{t('rd.newIn')}</label>
              <DatePicker selected={newIn} onChange={(d) => { setNewIn(d); if (newOut && d && newOut <= d) setNewOut(null); }}
                filterDate={(d) => !otherBusy.has(ymd(d))} dateFormat='dd/MM/yyyy' locale={locale} placeholderText={t('rd.datePh')} />
            </div>
            <div>
              <label>{t('rd.newOut')}</label>
              <DatePicker selected={newOut} onChange={setNewOut} minDate={newIn ? new Date(newIn.getTime() + 86400000) : undefined}
                filterDate={(d) => !newIn || rangeFree(newIn, d)} dateFormat='dd/MM/yyyy' locale={locale} placeholderText={t('rd.datePh')} />
            </div>
            <button type='button' className='a-btn p' disabled={busy} onClick={saveDates}>{t('rd.saveDates')}</button>
            <button type='button' className='a-btn' onClick={() => setShowDates(false)}>{t('common.cancel')}</button>
            <span className='a-muted' style={{ fontSize: 12 }}>{t('rd.repriced')}</span>
          </div>
        )}
        <div className='a-facts'>
          <div><small>{t('rd.checkIn')}</small><b>{longDate(r.checkIn)}</b></div>
          <div><small>{t('rd.checkOut')}</small><b>{longDate(r.checkOut)}</b></div>
          <div><small>{t('rd.stay')}</small><b>{plural(t, 'common.nights', info.nights)}</b><span>{plural(t, 'common.guests', info.guests)}</span></div>
          <div><small>{t('rd.totalDue')}</small><b style={{ color: 'var(--brand-dark)' }}>{f.money(r.totalPrice)}</b>{info.season && t.has(`rd.season.${info.season}`) && <span>{t(`rd.season.${info.season}`)}</span>}</div>
        </div>
      </div>

      <div className='a-two'>
        <div className='a-col'>
          <div className='a-card'><div className='a-pad'>
            <h3>{t('rd.extras')}</h3>
            <div className='a-extras'>
              {info.extras.map((e) => (
                <div key={e.key} className={`a-ex ${e.on ? 'on' : ''}`}>
                  <div className='ic'>{e.icon}</div>
                  <div><b>{e.name}</b><small>{e.on ? e.detail : t('rd.notRequested')}</small></div>
                </div>
              ))}
            </div>
            <div className='a-muted' style={{ marginTop: 12, fontSize: 13 }}>
              {info.extras.some((e) => e.on)
                ? <span dangerouslySetInnerHTML={{ __html: t('rd.prepare', { list: info.extras.filter((e) => e.on).map((e) => (e.key === 'baby' ? t('rd.prepareBaby') : t('rd.prepareSets', { count: info.guests, name: e.name.toLowerCase() }))).join(', ') }) }} />
                : t('rd.nothingToPrepare')}
            </div>
          </div></div>

          {r.comentarios ? (
            <div className='a-card'><div className='a-pad'><h3>{t('rd.comments')}</h3><div className='a-note'>{r.comentarios}</div></div></div>
          ) : null}

          <div className='a-card'><div className='a-pad'>
            <h3>{t('rd.property')}</h3>
            <div className='a-villa'>
              <div className='im' style={house.images?.[0] ? { backgroundImage: `url(${house.images[0]})` } : undefined} />
              <div style={{ flex: 1 }}>
                <b style={{ fontSize: 16 }}>{house.title}</b>
                <div className='a-muted' style={{ marginTop: 4 }}>{t('rd.propMeta', { beds: house.habitaciones ?? '–', baths: house.toilet ?? '–', guests: house.huespedes ?? '–' })}</div>
                <div style={{ marginTop: 8, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <Link to={`/property/${house._id}`} className='a-btn'>{t('rd.viewPage')}</Link>
                  <Link to={`/admin-panel/property/${house._id}`} className='a-btn'>{t('rd.editProperty')}</Link>
                </div>
              </div>
            </div>
          </div></div>

          <div className='a-card'><div className='a-pad'>
            <h3>{t('rd.travellersTitle')} <span className={`a-chip ${complete ? 'ok' : 'warn'}`}>{t('rd.travellersOf', { done: registered, total: info.guests })}</span></h3>
            <div className={`a-prog ${complete ? 'full' : ''}`}><i style={{ width: `${info.guests ? Math.min(100, (registered / info.guests) * 100) : 0}%` }} /></div>
            {registered > 0 && (
              <div style={{ overflowX: 'auto' }}>
                <table className='a-tbl'>
                  <thead><tr><th style={{ paddingLeft: 0 }}>{t('rd.col.name')}</th><th>{t('rd.col.document')}</th><th>{t('rd.col.nationality')}</th></tr></thead>
                  <tbody>
                    {r.viajeros.map((v, i) => (
                      <tr key={i}><td style={{ paddingLeft: 0 }}>{[v.nombre, v.primerApellido].filter(Boolean).join(' ')}</td><td>{v.numeroDocumento}</td><td>{v.paisNacionalidad}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div style={{ marginTop: 12, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <button type='button' className='a-btn' disabled={!complete} onClick={() => { setCurrentReservation(r); navigate('/admin-panel/pdf-download/' + r._id); }}>{t('rd.pdf')}</button>
              {!complete && <span className='a-chip warn'>{t('rd.missing', { count: Math.max(0, info.guests - registered) })}</span>}
            </div>
          </div></div>
        </div>

        <div className='a-col'>
          <div className='a-card'><div className='a-pad'>
            <h3>{t('rd.client')}</h3>
            <dl className='a-kv'>
              <dt>{t('rd.name')}</dt><dd>{guestName(r, t('common.client'))}</dd>
              <dt>{t('rd.email')}</dt><dd>{user.email ? <a href={`mailto:${user.email}`} style={{ color: 'var(--brand-dark)' }}>{user.email}</a> : '—'}</dd>
              <dt>{t('rd.phone')}</dt><dd>{r.phone || '—'}</dd>
              {address && <><dt>{t('rd.address')}</dt><dd>{address}</dd></>}
            </dl>
            <div style={{ marginTop: 14, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {user.email && <a className='a-btn' href={`mailto:${user.email}`}>{t('rd.sendEmail')}</a>}
              {r.phone && <a className='a-btn' href={`tel:${String(r.phone).replace(/\s/g, '')}`}>{t('rd.call')}</a>}
              {user._id && <Link to={`/admin-panel/guests/${user._id}`} className='a-btn'>{t('rd.viewUser')}</Link>}
            </div>
          </div></div>

          <div className='a-card'><div className='a-pad'>
            <h3>{t('rd.payment')}</h3>
            <div className='a-sum'>
              <div><span>{t('rd.lodging', { nights: plural(t, 'common.nights', info.nights) })}{info.perNight ? t('rd.perNight', { price: info.perNight }) : ''}</span><b>{f.money(info.lodging)}</b></div>
              {info.extras.filter((e) => e.on).map((e) => <div key={e.key}><span>{e.name}</span><b>{f.money(e.price)}</b></div>)}
              <div className='t'><span>{t('rd.total')}</span><span>{f.money(r.totalPrice)}</span></div>
            </div>
            <div style={{ marginTop: 12 }}><span className={`a-chip ${r.pagado ? 'ok' : 'bad'}`}>{r.pagado ? t('pay.paid') : t('pay.unpaid')}</span></div>
          </div></div>

          <div className='a-card'><div className='a-pad'>
            <h3>{t('rd.history')}</h3>
            <div className='a-tl'>
              <div><b>{t('rd.requested')}</b><br />{dateTime(r.createdAt)}</div>
              <div><b>{t('rd.lastEdit')}</b><br />{dateTime(r.editedAt)}</div>
              <div><b>{t('rd.id')}</b><br /><span style={{ fontFamily: 'monospace', fontSize: 12 }}>{r._id}</span></div>
            </div>
          </div></div>
        </div>
      </div>

      {confirmDeny && (
        <div role='dialog' aria-modal='true' aria-labelledby='deny-title' className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4'>
          <div className='w-full max-w-md rounded-lg bg-white p-6 shadow-xl'>
            <h3 id='deny-title' className='text-lg font-semibold text-gray-900'>{t('rd.denyTitle')}</h3>
            <p className='mt-2 text-sm text-gray-600'>{t('rd.denyText', { name: guestName(r, t('common.client')) })}</p>
            <div className='mt-5 flex justify-end gap-3'>
              <button type='button' className='a-btn' onClick={() => setConfirmDeny(false)}>{t('rd.back')}</button>
              <button type='button' className='a-btn p' style={{ background: '#d64545', borderColor: '#d64545' }} disabled={busy} onClick={deny}>{t('rd.denyYes')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReservationDetail;
