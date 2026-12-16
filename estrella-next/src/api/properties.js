import axios from './axios';

export const registerNewPropierty = (newPropierty) =>
  axios.post(`/houses/new-house`, newPropierty);

export const saveHouseOrderRequest = (ids) => axios.put('/houses/order', { ids });

export const getAllHouses = () => axios.get('/houses/all-houses');

export const deletePropertieRequest = (id) =>
  axios.delete(`/houses/delete-house/${id}`);

export const editPropertyRequest = (data) =>
  axios.post(`/houses/edit-house/${data.id}`, data);

export const clearBusyDaysRequest = (id) =>
  axios.post(`/houses/clear-busy-days/${id}`);
