'use client';

import { useForm } from 'react-hook-form';
import { uploadImage, describeUploadError } from '../../utils/uploadImages';
import { useState } from 'react';
import { useUser } from '../../context/user-context';
import { useHouses } from '../../context/houses-context';
import { useNavigate } from '@/lib/router';
import Loader from '../Loader';
import { PropertyFormLayout } from './PropertyFormParts';
import { useT } from '@/i18n/client';

const DashBoradMain = () => {
  const t = useT('admin');
  const [images, setImages] = useState([]);
  const [uploadError, setUploadError] = useState('');
  const [progress, setProgress] = useState('');
  const [prevImage, setPrevImage] = useState([]);
  const [owner, setOwner] = useState('');
  const [loading, setLoading] = useState(false);
  const { allClients } = useUser();
  const { createNewPropertie } = useHouses();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm();

  const onSubmit = handleSubmit(async (data) => {
    setLoading(true);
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

    data.images = imagesURL;
    data.owner = owner;

    try {
      const response = await createNewPropertie(data);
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

  const photos = (
    <>
      <label htmlFor='image'>{t('ep.photosCreate')}</label>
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
      <div className='a-muted' style={{ fontSize: 12, marginTop: 6 }}>{t('ep.photosLater')}</div>
      {prevImage.length > 0 && (
        <div className='a-photos a-mt'>
          {prevImage.map((image, idx) => (
            <div key={idx} className='a-photo new'>
              <img src={image} alt='' />
              <span className='n'>{idx === 0 ? t('ep.cover') : idx + 1}</span>
            </div>
          ))}
        </div>
      )}
    </>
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
          submitLabel={t('ep.create')}
          error={uploadError}
          busyText={progress}
          onCancel={() => navigate('/admin-panel/houses')}
        />
      </form>
    </>
  );
};

export default DashBoradMain;
