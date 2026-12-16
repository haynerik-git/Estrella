'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { stripLocale } from '@/i18n/config';

import {
  getAllHouses,
  registerNewPropierty,
  deletePropertieRequest,
  editPropertyRequest,
  clearBusyDaysRequest,
} from '../api/properties';
import {
  createGuestDataRequest,
  createNewReservationRequest,
  createReservationByAdminRequest,
  createReservationBackofficeRequest,
  editReservationDatesRequest,
  editReservationRequest,
  getAllReservationsRequest,
} from '../api/reservation';

import { verifyTokenRequest } from '../api/auth';

export const HousesContext = createContext();

export const useHouses = () => {
  const context = useContext(HousesContext);
  if (context === undefined) {
    throw new Error('useHouses must be used within a HousesProvider');
  }
  return context;
};

export const HousesProvider = ({ children, initialHouses = null }) => {
  const [houses, setHouses] = useState(initialHouses ?? []);
  const [currentHouse, setCurrentHouse] = useState(null);
  const [loading, setLoading] = useState(initialHouses == null);
  // 'pending' / 'failed': `houses` contiene solo los campos PUBLICOS que envia el servidor
  // (sin propietario ni reservas). 'full': datos completos recibidos de la API.
  const [dataState, setDataState] = useState(initialHouses != null ? 'pending' : 'full');
  const pathname = usePathname() ?? '';
  // El panel de administracion y el perfil leen house.owner / house.reservasId: hasta tener
  // los datos completos ven una lista vacia (igual que en la app original), nunca la publica.
  const inPrivateArea = /^\/(admin-panel|profile-panel)(\/|$)/.test(stripLocale(pathname));
  const hidePublicSubset = inPrivateArea && dataState !== 'full';
  const [errors, setErrors] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [currentReservation, setCurrentReservation] = useState(null);

  const fetchAllHouses = async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const response = await getAllHouses();
      console.log(response.data, 'response del fetchAllHouses');
      setHouses(response.data);
      setDataState('full');

      setLoading(false);
    } catch (error) {
      console.log(error);
      setDataState((s) => (s === 'pending' ? 'failed' : s));
      setErrors([error]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Si le serveur a deja fourni la liste, on la rafraichit sans etat de chargement.
    fetchAllHouses({ silent: initialHouses != null });
  }, []);

  const getCurrentHouse = (id) => {
    const house = houses.find((house) => house._id === id);
    console.log(house);
    setCurrentHouse(house);
  };
  const getCurrentHouseById = async (id) => {
    const house = await houses.find((house) => house._id === id);
    console.log(house);
    setCurrentHouse(house);
    return { message: 'success' };
  };

  const createNewPropertie = async (data) => {
    data.busyDays = [];
    data.reservasId = [];
    console.log(data, 'data');
    try {
      const response = await registerNewPropierty(data);
      console.log(response, 'response  del Create New Propertie');
      await fetchAllHouses();
      return response;
    } catch (error) {
      console.log(error);
      setErrors([error]);
    }
  };

  const deletePropertie = async (id) => {
    try {
      const response = await deletePropertieRequest(id);
      console.log(response, 'response del deletePropertie');
      await fetchAllHouses();
      return response;
    } catch (error) {
      console.log(error);
      setErrors([error]);
    }
  };

  const createNewReservation = async (data) => {
    try {
      const response = await createNewReservationRequest(data);
      console.log(response, 'response  del Create New Propertie');
      await fetchAllHouses();
      await getAllReservations();
      return response;
    } catch (error) {
      console.log(error);
      setErrors([error]);
    }
  };

  const editProperty = async (data) => {
    try {
      const response = await editPropertyRequest(data);
      console.log(response, 'response  del Create New Propertie');
      await fetchAllHouses();
      return response;
    } catch (error) {
      console.log(error);
      setErrors([error]);
    }
  };

  const clearBusyDays = async (id) => {
    const response = await clearBusyDaysRequest(id);
    await fetchAllHouses();
    await getCurrentHouseById(id);
    return response;
  };

  const getAllReservations = async () => {
    try {
      const response = await getAllReservationsRequest();
      console.log(response.data, 'response .data del getAllReservations');
      setReservations(response.data);
    } catch (error) {
      console.log(error);
      setErrors([error]);
    }
  };

  const getReservationById = (id) => {
    const reservation = reservations.find(
      (reservation) => reservation._id === id
    );
    console.log(reservation);
    setCurrentReservation(reservation);
    return reservation;
  };
  const editReservation = async (data) => {
    try {
      const response = await editReservationRequest(data);
      console.log(response, 'response  del Create New Propertie');
      await fetchAllHouses();
      await getAllReservations();
      return response;
    } catch (error) {
      console.log(error);
      setErrors([error]);
      return error?.response;
    }
  };
  const editReservationDates = async (data) => {
    try {
      const response = await editReservationDatesRequest(data);
      console.log(response, 'response  del Create New Propertie');
      await fetchAllHouses();
      await getAllReservations();
      return response;
    } catch (error) {
      console.log(error);
      setErrors([error]);
    }
  };
  const createNewReservationAdmin = async (data) => {
    try {
      const response = await createReservationByAdminRequest(data);
      console.log(response, 'response  del Create New Propertie');
      await fetchAllHouses();
      await getAllReservations();
      return response;
    } catch (error) {
      console.log(error);
      setErrors([error]);
    }
  };
  // Alta de reserva desde el backoffice: sin correos. Devuelve { ok, message }.
  const createReservationBackoffice = async (data) => {
    try {
      const response = await createReservationBackofficeRequest(data);
      await fetchAllHouses({ silent: true });
      await getAllReservations();
      return { ok: true, message: response.data?.message, data: response.data };
    } catch (error) {
      const status = error?.response?.status;
      const message =
        status === 401
          ? 'Tu sesión no es válida o ha caducado. Cierra sesión y vuelve a iniciar sesión.'
          : status === 403
          ? 'Esta acción es solo para administradores.'
          : error?.response?.data?.message || 'Error al crear la reserva';
      return { ok: false, message };
    }
  };
  const createGuestData = async (data) => {
    try {
      const response = await createGuestDataRequest(data);
      console.log(response, 'response  del Create New Propertie');
      await verifyTokenRequest();

      return response;
    } catch (error) {
      console.log(error);
      setErrors([error]);
    }
  };

  return (
    <HousesContext.Provider
      value={{
        createNewReservationAdmin,
        createReservationBackoffice,
        fetchAllHouses,
        houses: hidePublicSubset ? [] : houses,
        editReservation,
        setHouses,
        currentHouse,
        setCurrentHouse,
        getCurrentHouse,
        createNewPropertie,
        getCurrentHouseById,
        deletePropertie,
        createNewReservation,
        editProperty,
        clearBusyDays,
        getAllReservations,
        reservations,
        setReservations,
        currentReservation,
        setCurrentReservation,
        loading: hidePublicSubset && dataState === 'pending' ? true : loading,
        getReservationById,
        editReservationDates,
        createGuestData,
      }}>
      {children}
    </HousesContext.Provider>
  );
};
