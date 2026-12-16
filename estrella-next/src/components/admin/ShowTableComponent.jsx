'use client';

import { useMemo, useState } from 'react';
import { Link } from '@/lib/router';
import { useHouses } from '../../context/houses-context';
import {
  bookingStatus, colorFor, guestName, initials, nightsOf, parseDay, plural, useFmt,
} from './adminUi';
import { useT } from '@/i18n/client';

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const today0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };

// Noches (yyyy-MM-dd) que ocupa una reserva: entrada .. salida-1
const nightsList = (r) => {
  if (r.busyDays?.length) return [...r.busyDays].sort();
  const out = [];
  const ci = parseDay(r.checkIn), co = parseDay(r.checkOut);
  for (let d = ci; ci && co && d < co; d = addDays(d, 1)) out.push(ymd(d));
  return out;
};

// Dias bloqueados que no pertenecen a ninguna reserva, agrupados en tramos consecutivos
const blockRanges = (house, reservations) => {
  const covered = new Set();
  reservations.filter((r) => r.houseId?._id === house._id && !r.canceled).forEach((r) => nightsList(r).forEach((d) => covered.add(d)));
  const free = [...new Set(house.busyDays || [])].filter((d) => !covered.has(d)).sort();
  const ranges = [];
  free.forEach((d) => {
    const last = ranges[ranges.length - 1];
    if (last && ymd(addDays(parseDay(last.end), 1)) === d) last.end = d;
    else ranges.push({ start: d, end: d });
  });
  return ranges;
};

const Planning = ({ houses, reservations }) => {
  const t = useT('admin');
  const f = useFmt();
  const now = new Date();
  const [cursor, setCursor] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const days = new Date(cursor.y, cursor.m + 1, 0).getDate();
  const monthStart = ymd(new Date(cursor.y, cursor.m, 1));
  const monthEnd = ymd(new Date(cursor.y, cursor.m, days));
  const move = (n) => {
    const d = new Date(cursor.y, cursor.m + n, 1);
    setCursor({ y: d.getFullYear(), m: d.getMonth() });
  };
  const idx = (s) => Number(s.slice(8, 10)) - 1;
  const clip = (start, end) => {
    if (end < monthStart || start > monthEnd) return null;
    const s = Math.max(0, start < monthStart ? 0 : idx(start));
    const e = end > monthEnd ? days - 1 : idx(end);
    return { left: (s / days) * 100, width: ((e - s + 1) / days) * 100 };
  };
  const weekend = (d) => { const w = new Date(cursor.y, cursor.m, d).getDay(); return w === 0 || w === 6; };

  return (
    <div className='a-card' style={{ marginBottom: 18 }}>
      <div className='a-ch'>
        <h2>{t('plan.title')}</h2>
        <div className='a-sp' />
        <div className='a-seg'>
          <button type='button' onClick={() => move(-1)} aria-label={t('plan.prev')}>◀</button>
          <button type='button' className='on'>{cap(new Date(cursor.y, cursor.m, 1).toLocaleDateString(f.loc, { month: 'long' }))} {cursor.y}</button>
          <button type='button' onClick={() => move(1)} aria-label={t('plan.next')}>▶</button>
        </div>
        <button type='button' className='a-btn' onClick={() => setCursor({ y: now.getFullYear(), m: now.getMonth() })}>{t('plan.today')}</button>
      </div>
      <div className='a-plan'>
        <div className='a-plan-in'>
          <div className='a-prow h'>
            <div className='a-pname'>{t('plan.property')}</div>
            <div className='a-pdays' style={{ gridTemplateColumns: `repeat(${days}, 1fr)` }}>
              {Array.from({ length: days }, (_, i) => <span key={i} className={weekend(i + 1) ? 'we' : ''}>{i + 1}</span>)}
            </div>
          </div>
          {houses.map((h, hi) => {
            const color = colorFor(hi);
            const res = reservations.filter((r) => r.houseId?._id === h._id && !r.canceled);
            return (
              <div className='a-prow' key={h._id}>
                <div className='a-pname' title={h.title}>{h.title}</div>
                <div className='a-pdays' style={{ gridTemplateColumns: `repeat(${days}, 1fr)` }}>
                  {Array.from({ length: days }, (_, i) => <span key={i} className={weekend(i + 1) ? 'we' : ''} />)}
                  {blockRanges(h, reservations).map((b) => {
                    const c = clip(b.start, b.end);
                    return c && <span key={b.start} className='a-bar' title={t('plan.blocked')} style={{ left: `calc(${c.left}% + 2px)`, width: `calc(${c.width}% - 4px)`, background: '#c47b2a' }}>{t('plan.block')}</span>;
                  })}
                  {res.map((r) => {
                    const n = nightsList(r);
                    if (!n.length) return null;
                    const c = clip(n[0], n[n.length - 1]);
                    if (!c) return null;
                    const st = bookingStatus(r);
                    return (
                      <Link key={r._id} to={`/admin-panel/bookings/${r._id}`} className={`a-bar ${st.key === 'pending' ? 'pend' : ''}`}
                        title={`${guestName(r, t('common.client'))} · ${f.short(r.checkIn)} → ${f.short(r.checkOut)} · ${t(`status.${st.key}`)}`}
                        style={{ left: `calc(${c.left}% + 2px)`, width: `calc(${c.width}% - 4px)`, background: color }}>
                        {guestName(r, t('common.client'))}
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
          {houses.length === 0 && <div className='a-empty'>{t('plan.noHouses')}</div>}
        </div>
      </div>
      <div className='a-legend'>
        <span><i style={{ background: '#11819c' }} />{t('plan.legend.booking')}</span>
        <span><i style={{ background: '#11819c', backgroundImage: 'repeating-linear-gradient(45deg,#ffffff80 0 3px,transparent 3px 6px)' }} />{t('status.pendingLong')}</span>
        <span><i style={{ background: '#c47b2a' }} />{t('plan.legend.blocked')}</span>
      </div>
    </div>
  );
};

// ---------- Ingresos ----------
const PERIODS = ['month', 'next', '3m', 'year', 'all'];
const amountOf = (r) => Number(r.totalPrice) || 0;
// paid = aceptada y cobrada · due = aceptada por cobrar · wait = pendiente de aceptar. Las canceladas no cuentan.
const kindOf = (r) => (r.canceled ? null : !r.accepted ? 'wait' : r.pagado ? 'paid' : 'due');
const monthKey = (y, m) => `${y}-${String(m + 1).padStart(2, '0')}`;

// Reparte el importe de una reserva entre los meses que ocupa, proporcionalmente a las noches de cada mes
// (una estancia de dic. a feb. cuenta en los tres meses). Devuelve [[yyyy-MM, importe], ...].
const splitByMonth = (r) => {
  const total = amountOf(r);
  const start = parseDay(r.checkIn);
  const end = parseDay(r.checkOut);
  if (!start) return [];
  const nights = {};
  if (end && end > start) {
    for (let d = new Date(start); d < end; d.setDate(d.getDate() + 1)) {
      const k = monthKey(d.getFullYear(), d.getMonth());
      nights[k] = (nights[k] || 0) + 1;
    }
  } else {
    nights[monthKey(start.getFullYear(), start.getMonth())] = 1;
  }
  const n = Object.values(nights).reduce((a, b) => a + b, 0);
  return Object.entries(nights).map(([k, c]) => [k, (total * c) / n]);
};

const Revenue = ({ reservations }) => {
  const t = useT('admin');
  const f = useFmt();
  const [period, setPeriod] = useState('month');

  const data = useMemo(() => {
    const now = new Date();
    const y = now.getFullYear(), m = now.getMonth();
    const end3 = new Date(y, m + 2, 1);
    const nextM = new Date(y, m + 1, 1);
    const bounds = {
      month: [monthKey(y, m), monthKey(y, m)],
      next: [monthKey(nextM.getFullYear(), nextM.getMonth()), monthKey(nextM.getFullYear(), nextM.getMonth())],
      '3m': [monthKey(y, m), monthKey(end3.getFullYear(), end3.getMonth())],
      year: [`${y}-01`, `${y}-12`],
      all: ['0000-00', '9999-99'],
    }[period];
    const inPeriod = ([k]) => k >= bounds[0] && k <= bounds[1];

    const tot = { paid: 0, due: 0, wait: 0, nPaid: 0, nDue: 0, nWait: 0 };
    const byHouse = new Map();
    const months = [];
    for (let i = -2; i <= 5; i += 1) {
      const d = new Date(y, m + i, 1);
      months.push({ key: monthKey(d.getFullYear(), d.getMonth()), date: d, cur: i === 0, paid: 0, due: 0, wait: 0 });
    }
    reservations.forEach((r) => {
      const kind = kindOf(r);
      if (!kind) return;
      const shares = splitByMonth(r);
      // Barras: 2 meses atras + mes actual + 5 siguientes (importe repartido por noches)
      shares.forEach(([k, amt]) => { const slot = months.find((x) => x.key === k); if (slot) slot[kind] += amt; });
      // Totales del periodo: solo la parte de la estancia que cae dentro del periodo
      const inside = shares.filter(inPeriod);
      if (!inside.length) return;
      const amt = inside.reduce((a, [, v]) => a + v, 0);
      tot[kind] += amt;
      tot[`n${kind[0].toUpperCase()}${kind.slice(1)}`] += 1;
      if (kind !== 'wait') {
        const id = r.houseId?._id || 'x';
        const cur = byHouse.get(id) || { title: r.houseId?.title || '', total: 0, n: 0 };
        cur.total += amt; cur.n += 1;
        byHouse.set(id, cur);
      }
    });
    const max = Math.max(1, ...months.map((x) => x.paid + x.due + x.wait));
    const houses = [...byHouse.values()].sort((x, y2) => y2.total - x.total).slice(0, 6);
    return { tot, months, max, houses, topHouse: Math.max(1, ...houses.map((h) => h.total)) };
  }, [reservations, period]);

  const { tot } = data;
  const confirmed = tot.paid + tot.due;
  const nConfirmed = tot.nPaid + tot.nDue;
  const avg = nConfirmed ? Math.round(confirmed / nConfirmed) : 0;

  return (
    <div className='a-card a-rev'>
      <div className='a-ch'>
        <h2>{t('rev.title')}</h2>
        <div className='a-sp' />
        <div className='a-seg'>
          {PERIODS.map((k) => (
            <button key={k} type='button' className={period === k ? 'on' : ''} onClick={() => setPeriod(k)}>{t(`rev.p.${k}`)}</button>
          ))}
        </div>
      </div>

      <div className='a-rev-body'>
        <div className='a-rev-main'>
          <div className='a-earn'>
            <small>{t('rev.confirmed')}</small>
            <b>{f.money(confirmed)}</b>
            <span>{plural(t, 'rev.confirmedSub', nConfirmed)}</span>
          </div>
          <div className='a-rev-tiles'>
            <div><small>{t('rev.paid')}</small><b style={{ color: '#157a52' }}>{f.money(tot.paid)}</b><span>{plural(t, 'rev.paidSub', tot.nPaid)}</span></div>
            <div><small>{t('rev.due')}</small><b style={{ color: '#a8660b' }}>{f.money(tot.due)}</b><span>{plural(t, 'rev.dueSub', tot.nDue)}</span></div>
            <div><small>{t('rev.wait')}</small><b style={{ color: 'var(--a-mut)' }}>{f.money(tot.wait)}</b><span>{plural(t, 'rev.waitSub', tot.nWait)}</span></div>
            <div><small>{t('rev.avg')}</small><b>{f.money(avg)}</b><span>{t('rev.avgSub')}</span></div>
          </div>
        </div>

        <div className='a-rev-chart'>
          <div className='a-rev-h'>
            <b>{t('rev.chart')}</b>
            <span><i className='dot paid' /> {t('rev.paid')} <i className='dot due' /> {t('rev.due')} <i className='dot wait' /> {t('rev.wait')}</span>
          </div>
          <div className='bars'>
            {data.months.map((mo) => {
              const total = mo.paid + mo.due + mo.wait;
              const label = cap(mo.date.toLocaleDateString(f.loc, { month: 'short' }).replace('.', ''));
              return (
                <div key={mo.key} className={`col${mo.cur ? ' cur' : ''}`} title={`${label}: ${f.money(total)}`}>
                  <span className='amt'>{total ? f.money(total) : ''}</span>
                  <div className='stack'>
                    {mo.wait > 0 && <i className='wait' style={{ height: `${(mo.wait / data.max) * 100}%` }} />}
                    {mo.due > 0 && <i className='due' style={{ height: `${(mo.due / data.max) * 100}%` }} />}
                    {mo.paid > 0 && <i className='paid' style={{ height: `${(mo.paid / data.max) * 100}%` }} />}
                  </div>
                  <small>{label}</small>
                </div>
              );
            })}
          </div>
        </div>

        <div className='a-rev-houses'>
          <div className='a-rev-h'><b>{t('rev.byHouse')}</b><span className='a-muted'>{t('rev.byHouseSub')}</span></div>
          {data.houses.length === 0 ? <p className='a-muted'>{t('rev.noHouse')}</p> : (
            <ul>
              {data.houses.map((h, i) => (
                <li key={h.title + i}>
                  <div className='top'><span>{h.title || t('common.sinPropiedad')}</span><b>{f.money(h.total)}</b></div>
                  <div className='bar'><i style={{ width: `${(h.total / data.topHouse) * 100}%`, background: colorFor(i) }} /></div>
                  <small className='a-muted'>{plural(t, 'common.reservations', h.n)}</small>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <p className='a-rev-note'>{t('rev.note')}</p>
    </div>
  );
};

const Dashboard = () => {
  const t = useT('admin');
  const f = useFmt();
  const { houses, reservations } = useHouses();
  const list = reservations || [];
  const hs = houses || [];

  const k = useMemo(() => {
    const t = today0(), t7 = addDays(t, 7), tomorrow = addDays(t, 1);
    const live = list.filter((r) => !r.canceled);
    const active = live.filter((r) => r.accepted && parseDay(r.checkOut) >= t);
    const arrivals = live.filter((r) => { const ci = parseDay(r.checkIn); return ci >= t && ci <= t7; });
    const arrToday = arrivals.filter((r) => parseDay(r.checkIn).getTime() === t.getTime()).length;
    const arrTomorrow = arrivals.filter((r) => parseDay(r.checkIn).getTime() === tomorrow.getTime()).length;
    const pending = list.filter((r) => !r.accepted && !r.canceled).length;
    const y = t.getFullYear(), m = t.getMonth(), dim = new Date(y, m + 1, 0).getDate();
    const prefix = `${y}-${String(m + 1).padStart(2, '0')}`;
    const busy = hs.reduce((a, h) => a + new Set((h.busyDays || []).filter((d) => d.startsWith(prefix))).size, 0);
    const occ = hs.length ? Math.round((busy / (hs.length * dim)) * 100) : 0;
    return { active: active.length, arrivals: arrivals.length, arrToday, arrTomorrow, pending, occ };
  }, [list, hs]);

  const upcoming = useMemo(() => {
    const t = today0();
    return list.filter((r) => !r.canceled && parseDay(r.checkOut) >= t)
      .sort((a, b) => parseDay(a.checkIn) - parseDay(b.checkIn)).slice(0, 6);
  }, [list]);

  return (
    <div>
      <div className='a-kpis'>
        <div className='a-card a-kpi'><div className='l'>{t('dash.kpi.active')}</div><div className='v'>{k.active}</div><div className='d m'>{t('dash.kpi.activeSub')}</div></div>
        <div className='a-card a-kpi'><div className='l'>{t('dash.kpi.arrivals')}</div><div className='v'>{k.arrivals}</div><div className='d m'>{t('dash.kpi.arrivalsSub', { today: k.arrToday, tomorrow: k.arrTomorrow })}</div></div>
        <div className='a-card a-kpi'><div className='l'>{t('dash.kpi.occ')}</div><div className='v'>{k.occ}%</div><div className='d m'>{t('dash.kpi.occSub')}</div></div>
        <Link to='/admin-panel/bookings' className='a-card a-kpi' style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className='l'>{t('dash.kpi.pending')}</div><div className='v' style={{ color: k.pending ? '#a8660b' : undefined }}>{k.pending}</div><div className='d m'>{t('dash.kpi.pendingSub')}</div>
        </Link>
      </div>

      <Revenue reservations={list} />

      <Planning houses={hs} reservations={list} />

      <div className='a-grid2'>
        <div className='a-card'>
          <div className='a-ch'><h2>{t('up.title')}</h2></div>
          {upcoming.length === 0 ? <div className='a-empty'>{t('up.empty')}</div> : (
            <div style={{ overflowX: 'auto' }}>
              <table className='a-tbl'>
                <thead><tr><th>{t('up.col.guest')}</th><th>{t('up.col.dates')}</th><th>{t('up.col.status')}</th></tr></thead>
                <tbody>
                  {upcoming.map((r, i) => {
                    const st = bookingStatus(r);
                    return (
                      <tr key={r._id}>
                        <td>
                          <Link to={`/admin-panel/bookings/${r._id}`} className='a-who' style={{ textDecoration: 'none', color: 'inherit' }}>
                            <div className='a-av' style={{ background: colorFor(i) }}>{initials(r.userId?.name)}</div>
                            <div><b>{guestName(r, t('common.client'))}</b><small>{r.houseId?.title}</small></div>
                          </Link>
                        </td>
                        <td>{f.short(r.checkIn)} → {f.short(r.checkOut)}<br /><small className='a-muted'>{plural(t, 'common.nights', nightsOf(r))}</small></td>
                        <td><span className={`a-chip ${st.tone}`}>{t(`status.${st.key}`)}</span></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <div className='a-card'>
          <div className='a-ch'><h2>{t('qa.title')}</h2></div>
          <div style={{ padding: 16, display: 'grid', gap: 10 }}>
            <Link to='/admin-panel/new-booking' className='a-btn p'>{t('action.newBooking')}</Link>
            <Link to='/admin-panel/new-property' className='a-btn'>{t('action.createHouse')}</Link>
            <Link to='/admin-panel/bookings' className='a-btn'>{t('qa.allBookings')}</Link>
            <Link to='/admin-panel/guests' className='a-btn'>{t('qa.users')}</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
