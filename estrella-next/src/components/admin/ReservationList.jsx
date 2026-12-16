'use client';

import { useMemo, useState } from 'react';
import { Link, useNavigate } from '@/lib/router';
import { useHouses } from '../../context/houses-context';
import {
  bookingStatus, colorFor, guestName, initials, nightsOf, parseDay, plural, useFmt,
} from './adminUi';
import { useT } from '@/i18n/client';

const PER_PAGE = 15;
const TABS = ['all', 'pending', 'active', 'upcoming', 'done', 'canceled'];

const ReservationList = () => {
  const t = useT('admin');
  const f = useFmt();
  const { reservations, setCurrentReservation, houses } = useHouses();
  const navigate = useNavigate();
  const [tab, setTab] = useState('all');
  const [q, setQ] = useState('');
  const [houseId, setHouseId] = useState('');
  const [pay, setPay] = useState('all');
  const [sort, setSort] = useState('created');
  const [page, setPage] = useState(1);

  const all = reservations || [];
  const payOk = (r) => pay === 'all' || (pay === 'paid' ? !!r.pagado : !r.pagado);
  // Los contadores de los estados respetan el filtro de pago (los filtros se acumulan).
  const counts = useMemo(() => {
    const base = all.filter(payOk);
    const c = { all: base.length };
    base.forEach((r) => { const k = bookingStatus(r).key; c[k] = (c[k] || 0) + 1; });
    return c;
  }, [all, pay]);
  const payCounts = useMemo(() => {
    const paid = all.filter((r) => r.pagado).length;
    return { all: all.length, paid, unpaid: all.length - paid };
  }, [all]);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const filtered = all.filter((r) => {
      if (tab !== 'all' && bookingStatus(r).key !== tab) return false;
      if (!payOk(r)) return false;
      if (houseId && r.houseId?._id !== houseId) return false;
      if (!needle) return true;
      return [r.houseId?.title, guestName(r), r.userId?.email, r._id].some((v) => String(v || '').toLowerCase().includes(needle));
    });
    return [...filtered].sort((a, b) =>
      sort === 'checkIn' ? parseDay(b.checkIn) - parseDay(a.checkIn) : new Date(b.createdAt) - new Date(a.createdAt)
    );
  }, [all, tab, pay, q, houseId, sort]);

  const pages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  const cur = Math.min(page, pages);
  const slice = rows.slice((cur - 1) * PER_PAGE, cur * PER_PAGE);
  const reset = (fn) => (v) => { fn(v); setPage(1); };

  return (
    <div>
      <div className='a-toolbar'>
        <label className='a-search'>🔍
          <input type='search' placeholder={t('rl.search')} value={q} onChange={(e) => reset(setQ)(e.target.value)} />
        </label>
        <div className='a-seg'>
          {TABS.map((k) => (
            <button key={k} type='button' className={tab === k ? 'on' : ''} onClick={() => reset(setTab)(k)}>
              {t(`rl.tab.${k}`)}{counts[k] !== undefined || k === 'all' ? ` · ${counts[k] || 0}` : ''}
            </button>
          ))}
        </div>
        <div className='a-seg' role='group' aria-label={t('rl.pay.label')}>
          {['all', 'paid', 'unpaid'].map((k) => (
            <button key={k} type='button' className={pay === k ? 'on' : ''} onClick={() => reset(setPay)(k)}>
              {t(`rl.pay.${k}`)} · {payCounts[k]}
            </button>
          ))}
        </div>
        <div className='a-sp' />
        <select value={houseId} onChange={(e) => reset(setHouseId)(e.target.value)} aria-label={t('rl.house')}>
          <option value=''>{t('rl.houseAll')}</option>
          {(houses || []).map((h) => <option key={h._id} value={h._id}>{h.title}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label={t('rl.sort')}>
          <option value='created'>{t('rl.sortCreated')}</option>
          <option value='checkIn'>{t('rl.sortCheckIn')}</option>
        </select>
      </div>

      <details className='a-legend-box'>
        <summary>{t('rl.legend.summary')}</summary>
        <ul>
          <li><span className='a-chip warn'>{t('status.pending')}</span> {t('rl.legend.pending')}</li>
          <li><span className='a-chip info'>{t('status.upcoming')}</span> {t('rl.legend.upcoming')}</li>
          <li><span className='a-chip ok'>{t('status.active')}</span> {t('rl.legend.active')}</li>
          <li><span className='a-chip mut'>{t('status.done')}</span> {t('rl.legend.done')}</li>
          <li><span className='a-chip bad'>{t('status.canceled')}</span> {t('rl.legend.canceled')}</li>
        </ul>
        <p dangerouslySetInnerHTML={{ __html: t('rl.legend.note') }} />
      </details>

      <div className='a-card'>
        {slice.length === 0 ? <div className='a-empty'>{t('rl.empty')}</div> : (
          <div style={{ overflowX: 'auto' }}>
            <table className='a-tbl'>
              <thead>
                <tr><th>{t('rl.col.guest')}</th><th>{t('rl.col.property')}</th><th>{t('rl.col.stay')}</th><th className='hide-m'>{t('rl.col.total')}</th><th className='hide-m'>{t('rl.col.travellers')}</th><th>{t('rl.col.status')}</th><th /></tr>
              </thead>
              <tbody>
                {slice.map((r, i) => {
                  const st = bookingStatus(r);
                  const done = (r.viajeros?.length || 0) >= (r.guests || 0) && r.guests > 0;
                  return (
                    <tr key={r._id}>
                      <td>
                        <div className='a-who'>
                          <div className='a-av' style={{ background: colorFor(i) }}>{initials(r.userId?.name)}</div>
                          <div><b>{guestName(r, t('common.client'))}</b><small>{r.userId?.email}</small></div>
                        </div>
                      </td>
                      <td>{r.houseId?.title}</td>
                      <td>
                        {f.date(r.checkIn)} → {f.date(r.checkOut)}
                        <br /><small className='a-muted'>{t('rl.nightsGuests', { nights: plural(t, 'common.nights', nightsOf(r)), guests: plural(t, 'common.guests', r.guests || 0) })}</small>
                      </td>
                      <td className='hide-m'><b>{f.money(r.totalPrice)}</b>{r.pagado && <><br /><small style={{ color: '#157a52' }}>{t('pay.paid')}</small></>}</td>
                      <td className='hide-m'>
                        <button
                          type='button'
                          title={t('rl.pdfTitle')}
                          disabled={!done}
                          className={`a-chip ${done ? 'ok' : 'warn'}`}
                          style={{ border: 0, cursor: done ? 'pointer' : 'not-allowed' }}
                          onClick={() => { setCurrentReservation(r); navigate('/admin-panel/pdf-download/' + r._id); }}>
                          {r.viajeros?.length || 0}/{r.guests}
                        </button>
                      </td>
                      <td>
                        <span className={`a-chip ${st.tone}`}>{t(`status.${st.key}`)}</span>
                        <div style={{ marginTop: 4 }}>
                          <span className={`a-chip ${r.pagado ? (r.canceled ? 'warn' : 'ok') : 'mut'}`} style={{ fontSize: 11 }}>{r.pagado ? t('pay.paid') : t('pay.unpaid')}</span>
                        </div>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <Link to={`/admin-panel/bookings/${r._id}`} className='a-btn' onClick={() => setCurrentReservation(r)}>{t('common.detail')}</Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <div className='a-pager'>
          <span>{rows.length ? t('rl.showing', { from: (cur - 1) * PER_PAGE + 1, to: Math.min(cur * PER_PAGE, rows.length), total: rows.length }) : t('rl.zero')}</span>
          <div className='a-sp' />
          <button type='button' className='a-btn' disabled={cur <= 1} onClick={() => setPage(cur - 1)}>◀</button>
          <span className='a-btn p' style={{ cursor: 'default' }}>{cur} / {pages}</span>
          <button type='button' className='a-btn' disabled={cur >= pages} onClick={() => setPage(cur + 1)}>▶</button>
        </div>
      </div>
    </div>
  );
};

export default ReservationList;
