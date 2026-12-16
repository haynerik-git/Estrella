'use client';

import { useMemo, useState } from 'react';
import { Link } from '@/lib/router';
import { useUser } from '../../context/user-context';
import { colorFor, initials } from './adminUi';
import { useT } from '@/i18n/client';

const UserList = () => {
  const t = useT('admin');
  const { allClients, setCurrentClient } = useUser();
  const [q, setQ] = useState('');
  const [role, setRole] = useState('all');

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (allClients || [])
      .filter((c) => (role === 'all' ? true : role === 'admin' ? c.isAdmin : !c.isAdmin))
      .filter((c) => !needle || [c.name, c.surname, c.email, c.phone].some((v) => String(v || '').toLowerCase().includes(needle)))
      .sort((a, b) => String(a.name).localeCompare(String(b.name)));
  }, [allClients, q, role]);

  return (
    <div>
      <div className='a-toolbar'>
        <label className='a-search'>🔍
          <input type='search' placeholder={t('users.search')} value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <div className='a-seg'>
          {[['all', t('users.roleAll')], ['client', t('users.roleClient')], ['admin', t('users.roleAdmin')]].map(([k, l]) => (
            <button key={k} type='button' className={role === k ? 'on' : ''} onClick={() => setRole(k)}>{l}</button>
          ))}
        </div>
        <div className='a-sp' />
        <span className='a-muted'>{t('users.count', { count: rows.length })}</span>
      </div>
      <div className='a-card'>
        {rows.length === 0 ? <div className='a-empty'>{t('users.empty')}</div> : (
          <div style={{ overflowX: 'auto' }}>
            <table className='a-tbl'>
              <thead><tr><th>{t('users.col.user')}</th><th className='hide-m'>{t('users.col.phone')}</th><th>{t('users.col.bookings')}</th><th className='hide-m'>{t('users.col.role')}</th><th /></tr></thead>
              <tbody>
                {rows.map((c, i) => (
                  <tr key={c._id}>
                    <td>
                      <div className='a-who'>
                        <div className='a-av' style={{ background: colorFor(i) }}>{initials(c.name, c.surname)}</div>
                        <div><b>{c.name} {c.surname}</b><small>{c.email}</small></div>
                      </div>
                    </td>
                    <td className='hide-m'>{c.phone || '—'}</td>
                    <td><span className='a-chip info'>{c.reservasId?.length || 0}</span></td>
                    <td className='hide-m'>{c.isAdmin ? <span className='a-chip warn'>{t('users.badgeAdmin')}</span> : <span className='a-chip mut'>{t('users.badgeClient')}</span>}</td>
                    <td style={{ textAlign: 'right' }}>
                      <Link to={`/admin-panel/guests/${c._id}`} className='a-btn' onClick={() => setCurrentClient && setCurrentClient(c)}>{t('common.detail')}</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserList;
