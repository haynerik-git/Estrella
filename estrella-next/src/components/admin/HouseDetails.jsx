'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from '@/lib/router';
import { useParams } from '@/lib/router';
import { useHouses } from '../../context/houses-context';
import Calendar from '../Calendar';
import CreateReservationModal from '../CreateReservationModal';
import DeletePropertieModal from './DeletePropertieModal';
import ClearBusyDays from './ClearBusyDays';
import { bookingStatus, guestName, initials, nightsOf, plural, useFmt } from './adminUi';
import { useT } from '@/i18n/client';

import { MdOutlineIron, MdOutlinePets, MdOutlineOutdoorGrill, MdOutlinePool, MdOutlineCoffeeMaker, MdOutlineMicrowave, MdOutlineHeatPump, MdOutlineGarage, MdOutlineLocalMovies } from 'react-icons/md';
import { TbWashMachine, TbFridge, TbToolsKitchen2 } from 'react-icons/tb';
import { LuAirVent, LuTrees } from 'react-icons/lu';
import { FaWifi, FaUmbrellaBeach, FaCity, FaShoppingCart } from 'react-icons/fa';
import { LiaDoorOpenSolid } from 'react-icons/lia';
import { GrSatellite } from 'react-icons/gr';
import { GoPeople } from 'react-icons/go';
import { PiOvenLight, PiPicnicTable } from 'react-icons/pi';
import { GiToaster, GiBathtub, GiResize, GiFireplace } from 'react-icons/gi';
import { RiParkingBoxLine } from 'react-icons/ri';
import { IoChevronBack, IoChevronForward, IoClose, IoExpand } from 'react-icons/io5';

const EQUIPMENT = [
  ['plancha', MdOutlineIron],
  ['lavadora', TbWashMachine],
  ['acc', LuAirVent],
  ['frigorifico', TbFridge],
  ['wifi', FaWifi],
  ['bbq', MdOutlineOutdoorGrill],
  ['cafetera', MdOutlineCoffeeMaker],
  ['horno', PiOvenLight],
  ['microondas', MdOutlineMicrowave],
  ['tostadora', GiToaster],
  ['cinema', MdOutlineLocalMovies],
];

const Row = ({ icon: Icon, on = true, children }) => (
  <li className={`a-hrow${on ? '' : ' off'}`}>
    <span className='ic'><Icon size={20} aria-hidden /></span>
    <span>{children}</span>
  </li>
);

const Gallery = ({ images, title }) => {
  const t = useT('admin');
  const total = images.length;
  const [i, setI] = useState(0);
  const [full, setFull] = useState(false);
  const go = useCallback((d) => setI((x) => (total ? (x + d + total) % total : 0)), [total]);

  useEffect(() => setI(0), [images[0], total]);
  useEffect(() => {
    if (!full) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setFull(false);
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [full, go]);

  if (!total) return <div className='a-card a-empty'>{t('hd.noPhotos')}</div>;

  return (
    <div className='a-card a-gal'>
      <div className='main'>
        <img src={images[i]} alt={`${title} ${i + 1}`} onClick={() => setFull(true)} />
        {total > 1 && (
          <>
            <button type='button' className='nav l' onClick={() => go(-1)} aria-label={t('hd.prev')}><IoChevronBack size={22} /></button>
            <button type='button' className='nav r' onClick={() => go(1)} aria-label={t('hd.next')}><IoChevronForward size={22} /></button>
          </>
        )}
        <span className='cnt'>{i + 1} / {total}</span>
        <button type='button' className='zoom' onClick={() => setFull(true)} aria-label={t('hd.fullscreen')}><IoExpand size={18} /></button>
        {i === 0 && <span className='cover'>{t('ep.cover')}</span>}
      </div>
      {total > 1 && (
        <div className='thumbs'>
          {images.map((src, idx) => (
            <button type='button' key={src + idx} className={idx === i ? 'on' : ''} onClick={() => setI(idx)} aria-label={t('hd.photoN', { n: idx + 1 })}>
              <img src={src} alt='' loading='lazy' />
            </button>
          ))}
        </div>
      )}
      {full && (
        <div className='a-lightbox' role='dialog' aria-modal='true' onClick={() => setFull(false)}>
          <button type='button' className='x' onClick={() => setFull(false)} aria-label={t('hd.closeAria')}><IoClose size={28} /></button>
          {total > 1 && <button type='button' className='nav l' onClick={(e) => { e.stopPropagation(); go(-1); }} aria-label={t('hd.prev')}><IoChevronBack size={30} /></button>}
          <img src={images[i]} alt={`${title} ${i + 1}`} onClick={(e) => e.stopPropagation()} />
          {total > 1 && <button type='button' className='nav r' onClick={(e) => { e.stopPropagation(); go(1); }} aria-label={t('hd.next')}><IoChevronForward size={30} /></button>}
          <span className='cnt'>{i + 1} / {total}</span>
        </div>
      )}
    </div>
  );
};

const HouseDetails = () => {
  const t = useT('admin');
  const f = useFmt();
  const { currentHouse: house, getCurrentHouse, houses, reservations, setCurrentReservation } = useHouses();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isReserveOpen, setIsReserveOpen] = useState(false);
  const [lang, setLang] = useState('es');
  const { id } = useParams();

  useEffect(() => {
    getCurrentHouse(id);
  }, [id, houses]);

  const mine = useMemo(() => {
    const list = (reservations || []).filter((r) => (r.houseId?._id || r.houseId) === id);
    return list.sort((a, b) => String(b.checkIn).localeCompare(String(a.checkIn)));
  }, [reservations, id]);

  if (!house || house._id !== id) return <div className='a-card a-empty'>{t('hd.loading')}</div>;

  const tr = lang === 'es' ? house : { ...house, ...(house.translations?.[lang] || {}) };
  const langs = [['es', 'ES'], ...['en', 'fr', 'de'].filter((l) => house.translations?.[l]?.description || house.translations?.[l]?.title).map((l) => [l, l.toUpperCase()])];
  const owner = house.owner || {};
  const ownerName = [owner.name, owner.surname].filter(Boolean).join(' ');
  const equipment = EQUIPMENT.filter(([k]) => house[k]);
  const lat = parseFloat(house.latitude);
  const lon = parseFloat(house.longitude);
  const hasMap = Number.isFinite(lat) && Number.isFinite(lon);
  const distances = [
    [house.disPlaya, t('hd.toBeach'), FaUmbrellaBeach],
    [house.disCentro, t('hd.toCenter'), FaCity],
    [house.disSuper, t('hd.toSuper'), FaShoppingCart],
  ].filter(([v]) => v);
  const seasons = [
    [t('hd.season.low'), house.priceLow, t('hd.perNight')],
    [t('hd.season.mid'), house.priceMedium, t('hd.perNight')],
    [t('hd.season.high'), house.priceHigh, t('hd.perNight')],
    [t('hd.season.month'), house.priceMonth, t('hd.perMonth')],
  ];
  const stats = [
    [GoPeople, house.huespedes, t('hd.stat.guests')],
    [LiaDoorOpenSolid, house.habitaciones, t('hd.stat.bedrooms')],
    [GiBathtub, house.toilet, t('hd.stat.bathrooms')],
    [GiResize, `${house.mts2 || 0} m²`, t('hd.stat.area')],
    [TbToolsKitchen2, house.reservasId?.length || 0, t('hd.stat.bookings')],
  ];

  return (
    <div className='a-hd'>
      {isDeleteOpen && <DeletePropertieModal isOpen={isDeleteOpen} onClose={() => setIsDeleteOpen(false)} />}
      {isReserveOpen && <CreateReservationModal isOpen={isReserveOpen} onClose={() => setIsReserveOpen(false)} />}

      <div className='a-card a-hhead'>
        <div className='tx'>
          <h2>{house.title}</h2>
          {house.shortDescription && <p>{house.shortDescription}</p>}
          <div className='a-chips'>
            <span className='a-chip ok'>{t('pl.published')}</span>
            {ownerName && <span className='a-chip info'>{t('hd.owner', { name: ownerName })}</span>}
            <span className='a-chip mut'>{plural(t, 'common.photos', house.images?.length || 0)}</span>
          </div>
        </div>
        <div className='acts'>
          <Link to={`/property/${house._id}`} className='a-btn'>{t('hd.viewWeb')}</Link>
          <button type='button' className='a-btn' onClick={() => setIsReserveOpen(true)}>{t('hd.book')}</button>
          <Link to={`/admin-panel/property/${house._id}`} className='a-btn p'>{t('common.edit')}</Link>
          <button type='button' className='a-btn d' onClick={() => setIsDeleteOpen(true)}>{t('common.delete')}</button>
        </div>
      </div>

      <div className='a-two'>
        <div className='a-col'>
          <Gallery images={house.images || []} title={house.title} />

          <div className='a-card a-hstats'>
            {stats.map(([Icon, v, label]) => (
              <div key={label}>
                <span className='ic'><Icon size={22} aria-hidden /></span>
                <b>{v}</b>
                <small>{label}</small>
              </div>
            ))}
          </div>

          <div className='a-card a-pad'>
            <div className='a-hsh'>
              <h3>{t('hd.description')}</h3>
              {langs.length > 1 && (
                <div className='a-seg' role='tablist'>
                  {langs.map(([code, label]) => (
                    <button key={code} type='button' role='tab' aria-selected={lang === code} className={lang === code ? 'on' : ''} onClick={() => setLang(code)}>{label}</button>
                  ))}
                </div>
              )}
            </div>
            {tr.shortDescription && <p className='a-lead'>{tr.shortDescription}</p>}
            <p className='a-prose'>{tr.description || <span className='a-muted'>{t('hd.noDescLang')}</span>}</p>
          </div>

          {equipment.length > 0 && (
            <div className='a-card a-pad'>
              <div className='a-hsh'><h3>{t('hd.amenities')}</h3><span className='a-muted'>{t('hd.items', { count: equipment.length })}</span></div>
              <ul className='a-heq'>
                {equipment.map(([k, Icon]) => (
                  <li key={k}><Icon size={26} aria-hidden /><span>{t(`eq.${k}`)}</span></li>
                ))}
              </ul>
            </div>
          )}

          {distances.length > 0 && (
            <div className='a-card a-pad'>
              <div className='a-hsh'><h3>{t('hd.distances')}</h3></div>
              <ul className='a-hdist'>
                {distances.map(([v, label, Icon]) => (
                  <li key={label}>
                    <span className='ic'><Icon size={22} aria-hidden /></span>
                    <div><b>{v}</b><small>{label}</small></div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className='a-card a-pad'>
            <div className='a-hsh'><h3>{t('hd.prices')}</h3><span className='a-muted'>{t('hd.pricesHint')}</span></div>
            <div className='a-hprices'>
              {seasons.map(([label, price, unit]) => {
                const on = Number(price) > 0;
                return (
                  <div key={label} className={`p${on ? '' : ' off'}`}>
                    <small>{label}</small>
                    <b>{on ? f.money(price) : '—'}</b>
                    <span>{on ? unit : t('hd.notVisible')}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {hasMap && (
            <div className='a-card a-pad'>
              <div className='a-hsh'>
                <h3>{t('hd.location')}</h3>
                <a className='a-muted' target='_blank' rel='noopener noreferrer' href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=15/${lat}/${lon}`}>{t('hd.openMap')}</a>
              </div>
              <iframe
                title={t('hd.mapTitle', { title: house.title })}
                loading='lazy'
                className='a-hmap'
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${lon - 0.01}%2C${lat - 0.006}%2C${lon + 0.01}%2C${lat + 0.006}&layer=mapnik&marker=${lat}%2C${lon}`}
              />
              <p className='a-muted' style={{ marginTop: 8, fontSize: 12 }}>GPS: {house.latitude}, {house.longitude}</p>
            </div>
          )}
        </div>

        <aside className='a-col'>
          <div className='a-card a-pad'>
            <div className='a-hsh'><h3>{t('hd.calendar')}</h3><span className='a-muted'>{t('hd.busyDays', { count: house.busyDays?.length || 0 })}</span></div>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <Calendar busyDays={house.busyDays} />
            </div>
            <ClearBusyDays house={house} compact />
          </div>

          <div className='a-card a-pad'>
            <div className='a-hsh'><h3>{t('hd.bookingsHere')}</h3><span className='a-muted'>{mine.length}</span></div>
            {mine.length === 0 ? (
              <p className='a-muted'>{t('hd.noBookings')}</p>
            ) : (
              <ul className='a-hres'>
                {mine.slice(0, 6).map((r) => {
                  const st = bookingStatus(r);
                  return (
                    <li key={r._id}>
                      <Link to={`/admin-panel/bookings/${r._id}`} onClick={() => setCurrentReservation(r)}>
                        <span className='a-av'>{initials(r.userId?.name, r.userId?.surname)}</span>
                        <span className='tx'>
                          <b>{guestName(r, t('common.client'))}</b>
                          <small>{f.short(r.checkIn)} → {f.short(r.checkOut)} · {plural(t, 'common.nights', nightsOf(r))}</small>
                        </span>
                        <span className={`a-chip ${st.tone}`}>{t(`status.${st.key}`)}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
            {mine.length > 6 && <Link to='/admin-panel/bookings' className='a-btn' style={{ marginTop: 12, width: '100%' }}>{t('hd.viewAll')}</Link>}
          </div>

          <div className='a-card a-pad'>
            <div className='a-hsh'><h3>{t('hd.features')}</h3></div>
            <ul className='a-hlist'>
              {house.cocina && <Row icon={TbToolsKitchen2}>{t('hd.kitchen')}</Row>}
              <Row icon={MdOutlinePool} on={!!house.picina}>{house.picina ? t('hd.pool') : t('hd.noPool')}</Row>
              <Row icon={RiParkingBoxLine} on={!!house.parking}>{house.parking ? t('hd.parking') : t('hd.noParking')}</Row>
              {house.garage && <Row icon={MdOutlineGarage}>{t('hd.garage')}</Row>}
              <Row icon={LuTrees} on={!!house.jardin}>{house.jardin ? t('hd.garden') : t('hd.noGarden')}</Row>
              {house.terraza && <Row icon={PiPicnicTable}>{t('hd.terrace')}</Row>}
              <Row icon={GrSatellite} on={!!house.tvSatelite}>{house.tvSatelite ? t('hd.satTv') : t('hd.noSatTv')}</Row>
              <Row icon={MdOutlinePets} on={!!house.mascotas}>{house.mascotas ? t('hd.pets') : t('hd.noPets')}</Row>
              {house.chimenea && <Row icon={GiFireplace}>{t('hd.chimney')}</Row>}
              {house.calefaccion && <Row icon={MdOutlineHeatPump}>{t('hd.heating')}</Row>}
            </ul>
          </div>

          {(owner.email || owner.phone || ownerName) && (
            <div className='a-card a-pad'>
              <div className='a-hsh'><h3>{t('hd.ownerTitle')}</h3></div>
              <div className='a-hown'>
                <span className='a-av'>{initials(owner.name, owner.surname)}</span>
                <div>
                  <b>{ownerName || '—'}</b>
                  {owner.email && <a href={`mailto:${owner.email}`}>{owner.email}</a>}
                  {owner.phone && <a href={`tel:${owner.phone}`}>{owner.phone}</a>}
                </div>
              </div>
              {owner._id && <Link to={`/admin-panel/guests/${owner._id}`} className='a-btn' style={{ marginTop: 12, width: '100%' }}>{t('hd.viewUser')}</Link>}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

export default HouseDetails;
