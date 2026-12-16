'use client';

import { useMemo, useState } from 'react';
import { Link } from '@/lib/router';
import { useHouses } from '../../context/houses-context';
import { colorFor, plural } from './adminUi';
import { useT } from '@/i18n/client';

const PropertyList = () => {
  const t = useT('admin');
  const { houses, setCurrentHouse } = useHouses();
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('title');

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const f = (houses || []).filter((h) =>
      !needle || [h.title, h.owner?.name, h.owner?.surname].some((v) => String(v || '').toLowerCase().includes(needle))
    );
    return [...f].sort((a, b) =>
      sort === 'reservas' ? (b.reservasId?.length || 0) - (a.reservasId?.length || 0) : String(a.title).localeCompare(String(b.title))
    );
  }, [houses, q, sort]);

  return (
    <div>
      <div className='a-toolbar'>
        <label className='a-search'>🔍
          <input type='search' placeholder={t('pl.search')} value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <div className='a-sp' />
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label={t('rl.sort')}>
          <option value='title'>{t('pl.sortTitle')}</option>
          <option value='reservas'>{t('pl.sortBookings')}</option>
        </select>
      </div>
      {list.length === 0 ? <div className='a-card a-empty'>{t('pl.empty')}</div> : (
        <div className='a-houses'>
          {list.map((h, i) => (
            <div key={h._id} className='a-card a-house'>
              <div className='img' style={h.images?.[0] ? { backgroundImage: `url(${h.images[0]})` } : { background: `linear-gradient(135deg, ${colorFor(i)}aa, ${colorFor(i)})` }}>
                <span className='tag'>{plural(t, 'common.photos', h.images?.length || 0)}</span>
              </div>
              <div className='bd'>
                <h3>{h.title}</h3>
                <div className='meta'>
                  <span>{t('pl.beds', { count: h.habitaciones })}</span>
                  <span>{t('pl.guests', { count: h.huespedes })}</span>
                  <span>{t('pl.bookings', { count: h.reservasId?.length || 0 })}</span>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <span className='a-chip ok'>{t('pl.published')}</span>
                  <span className='a-muted' style={{ fontSize: 12 }}>
                    {t('pl.owner', { name: [h.owner?.name, h.owner?.surname].filter(Boolean).join(' ') || '—' })}
                  </span>
                </div>
              </div>
              <div className='ft'>
                <Link to={`/admin-panel/property/${h._id}`} className='a-btn p' style={{ flex: 1 }} onClick={() => setCurrentHouse && setCurrentHouse(h)}>{t('common.edit')}</Link>
                <Link to={`/admin-panel/houses/${h._id}`} className='a-btn'>{t('common.detail')}</Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PropertyList;
