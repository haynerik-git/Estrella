import { Router } from 'express';
import { requireAdmin } from '../middleware/auth.middleware.js';
import {
  getAllReservations,
  createNewReservation,
  editReservation,
  editReservationDates,
  createNewReservationByAdmin,
  createGuestData,
  createReservationBackoffice,
} from '../controllers/reservation.controller.js';

const router = Router();

router.get('/all-reservations', getAllReservations);

router.post(`/new-reservation`, createNewReservation);

router.post('/new-reservation-admin', createNewReservationByAdmin);

// Alta de reserva desde el backoffice: solo admin y SIN enviar ningun correo
router.post('/new-reservation-backoffice', requireAdmin, createReservationBackoffice);

router.post('/edit-reservation/:id', editReservation);

router.post('/edit-dates/:id', editReservationDates);

router.post('/new-guest', createGuestData);

export default router;
