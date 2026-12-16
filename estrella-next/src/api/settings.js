import axios from './axios';

export const getAllSettingsRequest = () => axios.get('/settings/all');

export const saveSettingsRequest = (data) => axios.put('/settings', data);

// Subida de imagenes de la marca (cuerpo binario). kind: logoLight | logoDark | favicon | ogImage | hero
export const uploadBrandImageRequest = (kind, blob) =>
  axios.post(`/settings/upload/${kind}`, blob, { headers: { 'Content-Type': blob.type || 'application/octet-stream' } });
