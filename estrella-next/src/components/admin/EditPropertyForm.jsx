'use client';

import { useForm } from 'react-hook-form';
import { uploadImage, describeUploadError } from '../../utils/uploadImages';
import { useEffect, useState } from 'react';
import { useUser } from '../../context/user-context';
import { useHouses } from '../../context/houses-context';
import { useNavigate } from '@/lib/router';
import Loader from '../Loader';
import { useParams } from '@/lib/router';
import { getDatesBetween } from '../../utils/datehelper';
import Calendar from '../Calendar';
import { PropertyFormLayout, Section } from './PropertyFormParts';
import ClearBusyDays from './ClearBusyDays';
import { useT } from '@/i18n/client';

const TRANSLATION_LANGS = [
  { code: 'en', label: 'EN' },
  { code: 'fr', label: 'FR' },
  { code: 'de', label: 'DE' },
];

const EditPropertyForm = () => {
  const t = useT('admin');
  const [images, setImages] = useState([]);
  const [uploadError, setUploadError] = useState('');
  const [progress, setProgress] = useState('');
  const [inOne, setInOne] = useState('');
  const [outOne, setOutOne] = useState('');
  const [inTwo, setInTwo] = useState('');
  const [outTwo, setOutTwo] = useState('');
  const [inThree, setInThree] = useState('');
  const [outThree, setOutThree] = useState('');
  const [prevImage, setPrevImage] = useState([]);

  const [loading, setLoading] = useState(false);
  const [oldImages, setOldImages] = useState([]);
  const [dragIdx, setDragIdx] = useState(null);
  // Reordena las fotos guardadas (arrastrar y soltar o flechas). Se guarda al pulsar "Guardar cambios".
  const moveOldImage = (from, to) => {
    if (from === to || to < 0 || to >= oldImages.length) return;
    const next = [...oldImages];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    setOldImages(next);
  };
  const { allClients } = useUser();
  const { getCurrentHouseById, currentHouse, editProperty } = useHouses();
  const navigate = useNavigate();
  const { id } = useParams();
  useEffect(() => {
    setLoading(true);
    const fetchHouseById = async () => {
      const response = await getCurrentHouseById(id);
      if (response.message === 'success') {
        setLoading(false);
      }
    };
    setOldImages(currentHouse.images);
    fetchHouseById();
  }, [id]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm({
    defaultValues: {
      title: currentHouse?.title,
      habitaciones: currentHouse?.habitaciones,
      huespedes: currentHouse?.huespedes,
      toilet: currentHouse?.toilet,
      mts2: currentHouse?.mts2,
      shortDescription: currentHouse?.shortDescription,
      description: currentHouse?.description,
      translations: {
        en: { title: currentHouse?.translations?.en?.title || '', shortDescription: currentHouse?.translations?.en?.shortDescription || '', description: currentHouse?.translations?.en?.description || '' },
        fr: { title: currentHouse?.translations?.fr?.title || '', shortDescription: currentHouse?.translations?.fr?.shortDescription || '', description: currentHouse?.translations?.fr?.description || '' },
        de: { title: currentHouse?.translations?.de?.title || '', shortDescription: currentHouse?.translations?.de?.shortDescription || '', description: currentHouse?.translations?.de?.description || '' },
      },
      picina: currentHouse?.picina,
      acc: currentHouse?.acc,
      plancha: currentHouse?.plancha,
      mascotas: currentHouse?.mascotas,
      lavadora: currentHouse?.lavadora,
      jardin: currentHouse?.jardin,
      terraza: currentHouse?.terraza,
      wifi: currentHouse?.wifi,
      bbq: currentHouse?.bbq,
      cocina: currentHouse?.cocina,
      frigorifico: currentHouse?.frigorifico,
      lavavajillas: currentHouse?.lavavajillas,
      microondas: currentHouse?.microondas,
      horno: currentHouse?.horno,
      cafetera: currentHouse?.cafetera,
      tostadora: currentHouse?.tostadora,
      hervidor: currentHouse?.hervidor,
      tvSatelite: currentHouse?.tvSatelite,
      parking: currentHouse?.parking,
      chimenea: currentHouse?.chimenea,
      calefaccion: currentHouse?.calefaccion,
      garage: currentHouse?.garage,
      cinema: currentHouse?.cinema,
      priceMonth: currentHouse?.priceMonth,
      latitude: currentHouse?.latitude,
      longitude: currentHouse?.longitude,
      disPlaya: currentHouse?.disPlaya,
      disCentro: currentHouse?.disCentro,
      disSuper: currentHouse?.disSuper,
      priceLow: currentHouse?.priceLow,
      priceMedium: currentHouse?.priceMedium,
      priceHigh: currentHouse?.priceHigh,
    },
  });
  const [owner, setOwner] = useState(currentHouse?.owner._id);
  // La casa puede llegar después del primer render: rellenar traducciones.
  useEffect(() => {
    TRANSLATION_LANGS.forEach(({ code }) => {
      ['title', 'shortDescription', 'description'].forEach((f) => {
        setValue(
          `translations.${code}.${f}`,
          currentHouse?.translations?.[code]?.[f] || ''
        );
      });
    });
  }, [currentHouse?._id, currentHouse?.translations]);
  const onSubmit = handleSubmit(async (data) => {
    setLoading(true);

    const days1 = getDatesBetween(inOne, outOne);
    const days2 = getDatesBetween(inTwo, outTwo);
    const days3 = getDatesBetween(inThree, outThree);
    const totalDays = [...days1, ...days2, ...days3, ...currentHouse.busyDays];
    console.log(totalDays, 'totalDays');
    setUploadError('');
    let imagesURL;
    try {
      imagesURL = await uploadImage(images, (done, total) => setProgress(total ? t('ep.upl.progress', { done, total }) : ''));
    } catch (err) {
      setUploadError(describeUploadError(err, t));
      setProgress('');
      setLoading(false);
      return;
    }
    setProgress('');
    imagesURL = [...oldImages, ...imagesURL];
    data.images = imagesURL;
    data.owner = owner;
    data.id = currentHouse?._id;
    data.busyDays = totalDays;
    console.log(data, 'data');
    try {
      const response = await editProperty(data);
      console.log(response);
      if (response.status === 200) {
        setLoading(false);
        navigate('/admin-panel/houses');
        reset();
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  });
  const getCurrentDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const rangeRow = (n, inV, setIn, outV, setOut) => (
    <div className='a-range' key={n}>
      <div>
        <label htmlFor={`range${n}`}>{t('ep.occupiedFrom', { n })}</label>
        <input type='date' id={`range${n}`} style={{ width: '100%' }} min={getCurrentDate()} onChange={(e) => setIn(e.target.value)} />
      </div>
      <div>
        <label htmlFor={`outrange${n}`}>{t('ep.until')}</label>
        <input type='date' id={`outrange${n}`} style={{ width: '100%' }} disabled={inV === ''} min={inV} value={outV} onChange={(e) => setOut(e.target.value)} />
      </div>
    </div>
  );

  const photos = (
    <>
      {oldImages?.length > 0 ? (
        <div className='a-photos'>
          {oldImages.map((image, idx) => (
            <div
              key={image}
              draggable
              onDragStart={() => setDragIdx(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIdx !== null) moveOldImage(dragIdx, idx);
                setDragIdx(null);
              }}
              onDragEnd={() => setDragIdx(null)}
              className={`a-photo ${idx === 0 ? 'cover' : ''}`}
              style={dragIdx === idx ? { opacity: 0.4 } : undefined}>
              <img src={image} alt='' draggable={false} />
              <span className='n'>{idx === 0 ? t('ep.cover') : idx + 1}</span>
              <button type='button' className='x' title={t('ep.removePhoto')} onClick={() => setOldImages(oldImages.filter((c) => c !== image))}>✕</button>
              <div className='mv'>
                <button type='button' title={t('ep.moveLeft')} disabled={idx === 0} onClick={() => moveOldImage(idx, idx - 1)}>◀</button>
                <button type='button' title={t('ep.moveRight')} disabled={idx === oldImages.length - 1} onClick={() => moveOldImage(idx, idx + 1)}>▶</button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className='a-muted'>{t('ep.noPhotos')}</div>
      )}
      <div className='a-mt'>
        <label htmlFor='image'>{t('ep.addPhotos')}</label>
        <input
          id='image'
          type='file'
          name='image'
          accept='image/jpeg,image/png,image/webp'
          multiple
          style={{ width: '100%', marginTop: 6 }}
          onChange={(e) => {
            setImages(e.target.files);
            for (let i = 0; i < e.target.files.length; i++) {
              const url = URL.createObjectURL(e.target.files[i]);
              setPrevImage((prev) => [...prev, url]);
            }
          }}
        />
      </div>
      {prevImage?.length > 0 && (
        <div className='a-photos a-mt'>
          {prevImage.map((image, idx) => (
            <div key={idx} className='a-photo new'>
              <img src={image} alt='' />
              <span className='n'>{t('ep.newPhoto')}</span>
            </div>
          ))}
        </div>
      )}
    </>
  );

  const calendar = (
    <Section title={t('ep.calendar.title')} hint={t('ep.calendar.hint')}>
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <Calendar busyDays={currentHouse?.busyDays} />
      </div>
      <ClearBusyDays house={currentHouse} />
      {rangeRow(1, inOne, setInOne, outOne, setOutOne)}
      {rangeRow(2, inTwo, setInTwo, outTwo, setOutTwo)}
      {rangeRow(3, inThree, setInThree, outThree, setOutThree)}
    </Section>
  );

  return (
    <>
      {loading && <Loader />}
      <form onSubmit={onSubmit}>
        <PropertyFormLayout
          register={register}
          errors={errors}
          owner={owner}
          setOwner={setOwner}
          allClients={allClients}
          photos={photos}
          calendar={calendar}
          submitLabel={t('ep.save')}
          error={uploadError}
          busyText={progress}
          onCancel={() => navigate('/admin-panel/houses')}
        />
      </form>
    </>
  );
};

export default EditPropertyForm;
