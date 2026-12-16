import crypto from 'crypto';
import Reservation from '../models/reservation.model.js';
import User from '../models/user.model.js';
import House from '../models/house.model.js';
import bcrypt from 'bcryptjs';
import {
  sendNewPassword,
  sendReservationModification,
  sendReservationNotification,
} from '../libs/mailing.js';

export const getAllReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find()
      .populate('houseId')
      .populate('userId');
    res.status(200).json(reservations);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener las reservas', error });
  }
};

export const createNewReservation = async (req, res) => {
  console.log(req.body);
  const {
    busyDays,
    email,
    houseId,
    userId,
    checkIn,
    checkOut,
    totalPrice,
    guests,
    comentarios,
    phone,
    needTowels,
    needBabyBed,
    needSheets,
    address,
    city,
    postalCode,
    country,
  } = req.body;

  try {
    const houseForReservation = await House.findById(houseId);
    // Comprobar si esa fecha ya esta ocupada en la casa por si hay un race condition.
    const houseBusyDays = houseForReservation.busyDays;
    const hasCommonItems = (array1, array2) => {
      return array1.some((item) => array2.includes(item));
    };
    if (hasCommonItems(houseBusyDays, busyDays)) {
      return res.status(400).json({
        message: 'La casa ya está reservada en esas fechas',
        error: 'La casa ya está reservada en esas fechas',
      });
    }
    const reservation = await Reservation.create(req.body);
    console.log(reservation);
    const userUpdate = await User.findOneAndUpdate(
      { email },
      { $push: { reservasId: reservation._id }, phone },
      { new: true }
    );
    console.log(userUpdate);
    const houseUpdate = await House.findByIdAndUpdate(
      { _id: houseId },
      {
        $push: { busyDays, reservasId: reservation._id },
      },
      { new: true }
    );
    console.log(houseUpdate);
    const newReservationEmail = {
      email,
      name: userUpdate.name,
      surname: userUpdate.surname,
      houseName: houseUpdate.title,
      checkIn,
      checkOut,
      totalPrice,
      guests,
      comments: comentarios,
      phone,
      refId: reservation._id,
    };
    // SEND EMAIL TO USER OF NEW RESERVATION CREATED
    const notification = await sendReservationNotification(newReservationEmail);

    res.status(201).json({
      reservation,
      userUpdate,
      houseUpdate,
      message: 'Reserva creada con éxito, en breve contactaremos contigo',
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al crear la reserva', error });
  }
};

export const editReservation = async (req, res) => {
  const { id } = req.params;

  try {
    const reservationToEdit = await Reservation.findById({ _id: id });
    const newData = { ...reservationToEdit._doc, ...req.body };

    // Reactivar una reserva cancelada: se vuelven a bloquear sus noches,
    // salvo que otra reserva ocupe ya alguna de ellas.
    const reactivating =
      reservationToEdit.canceled &&
      req.body.accepted === true &&
      req.body.canceled === false;
    if (reactivating) {
      const house = await House.findById(newData.houseId);
      const nights = newData.busyDays || [];
      const taken = nights.filter((d) => (house?.busyDays || []).includes(d));
      if (taken.length) {
        return res.status(409).json({
          message:
            'No se puede reactivar: otra reserva ocupa ya algunas de estas fechas (' +
            taken[0] +
            (taken.length > 1 ? ' …' : '') +
            ').',
        });
      }
      await House.findByIdAndUpdate(
        { _id: newData.houseId },
        {
          $addToSet: {
            busyDays: { $each: nights },
            reservasId: newData._id,
          },
        }
      );
    }

    if (req.body.canceled) {
      const houseUpdate = await House.findByIdAndUpdate(
        { _id: newData.houseId },
        {
          $pull: {
            busyDays: { $in: newData.busyDays },
            reservasId: newData._id,
          },
        },
        { new: true }
      );
    }

    const reservation = await Reservation.findByIdAndUpdate(
      { _id: id },
      newData,
      { new: true }
    )
      .populate('houseId')
      .populate('userId');
    console.log(
      reservationToEdit,
      'reservationToEdit++++++++++++++++++++++++++'
    );
    const status =
      reservation.accepted && reservation.canceled
        ? false
        : !reservation.accepted && reservation.canceled
        ? false
        : reservation.accepted
        ? true
        : false;
    const newReservationEmail = {
      email: reservation.userId.email,
      name: reservation.userId.name,
      surname: reservation.userId.surname,
      houseName: reservation.houseId.title,
      checkIn: reservation.checkIn,
      checkOut: reservation.checkOut,
      totalPrice: reservation.totalPrice,
      guests: reservation.guests,
      comments: reservation.comentarios,
      accepted: status,
      phone: reservation.phone,
      refId: reservation._id,
    };
    console.log(
      newReservationEmail,
      'newReservationEmail***********************'
    );
    await sendReservationModification(newReservationEmail);
    res
      .status(200)
      .json({ message: 'Probando la edición de reservas', reservation });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Error al editar la reserva', error });
  }
};

export const editReservationDates = async (req, res) => {
  const { id } = req.params;
  const { checkIn, checkOut, busyDays, oldBusyDays, totalPrice } = req.body;
  try {
    const reservationToEdit = await Reservation.findByIdAndUpdate(
      { _id: id },
      { checkIn, checkOut, busyDays, totalPrice },
      { new: true }
    );
    console.log(reservationToEdit, 'reservationToEdit');
    const houseUpdate = await House.findByIdAndUpdate(
      { _id: reservationToEdit.houseId },
      {
        $pull: {
          busyDays: oldBusyDays,
        },
      },
      { new: true }
    );
    const houseUpdate2 = await House.findByIdAndUpdate(
      { _id: reservationToEdit.houseId },
      {
        $push: {
          busyDays,
        },
      },
      { new: true }
    );

    //TODO: SEND NOTIFICATION TO USER FROM EDITED RESERVATION DATES
    res.status(200).json({ message: 'Reserva editada correctamente' });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Error al editar la reserva', error });
  }
};

export const createNewReservationByAdmin = async (req, res) => {
  const {
    busyDays,
    email,
    name,
    surname,

    houseId,

    checkIn,
    checkOut,
    totalPrice,
    guests,
    comentarios,
    phone,
    needTowels,
    needBabyBed,
    needSheets,
    address,
    city,
    postalCode,
    country,
  } = req.body;

  try {
    const userFound = await User.findOne({ email });
    const newPassword = Math.floor(10000000 + Math.random() * 90000000);
    console.log(newPassword);
    const passwordHash = await bcrypt.hash(newPassword.toString(), 10);
    if (!userFound) {
      const newUser = {
        email,
        name,
        surname,
        phone,
        password: passwordHash,
      };
      await User.create(newUser);
    }
    const createdUser = await User.findOne({ email });
    console.log(createdUser, 'createdUser');
    const houseForReservation = await House.findById(houseId);
    // Comprobar si esa fecha ya esta ocupada en la casa por si hay un race condition.
    const houseBusyDays = houseForReservation.busyDays;
    const hasCommonItems = (array1, array2) => {
      return array1.some((item) => array2.includes(item));
    };
    if (hasCommonItems(houseBusyDays, busyDays)) {
      return res.status(400).json({
        message: 'La casa ya está reservada en esas fechas',
        error: 'La casa ya está reservada en esas fechas',
      });
    }
    const reservation = await Reservation.create({
      ...req.body,
      userId: createdUser._id,
    });
    console.log(reservation);
    const userUpdate = await User.findOneAndUpdate(
      { email },
      { $push: { reservasId: reservation._id }, phone },
      { new: true }
    );
    console.log(userUpdate);
    const houseUpdate = await House.findByIdAndUpdate(
      { _id: houseId },
      {
        $push: { busyDays, reservasId: reservation._id },
      },
      { new: true }
    );
    console.log(houseUpdate);
    const newReservationEmail = {
      email,
      name: userUpdate.name,
      surname: userUpdate.surname,
      houseName: houseUpdate.title,
      checkIn,
      checkOut,
      totalPrice,
      guests,
      comments: comentarios,
      phone,
      refId: reservation._id,
    };
    // SEND EMAIL TO USER OF NEW RESERVATION CREATED
    const notification = await sendReservationNotification(newReservationEmail);
    const notificationNewPassword = await sendNewPassword(
      email,
      newPassword.toString()
    );

    res.status(201).json({
      reservation,
      userUpdate,
      houseUpdate,
      message: 'Reserva creada con éxito, en breve contactaremos contigo',
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al crear la reserva', error });
  }
};

export const createGuestData = async (req, res) => {
  const { _id } = req.body;

  const newGuest = {
    nombre: req.body.nombre,
    primerApellido: req.body.primerApellido,
    paisNacionalidad: req.body.paisNacionalidad,
    tipoDocumento: req.body.tipoDocumento,
    numeroDocumento: req.body.numeroDocumento,
    fechaExpedicion: req.body.fechaExpedicion,
    sexo: req.body.sexo,
    fechaNacimiento: req.body.fechaNacimiento,
    fechaEntrada: req.body.fechaEntrada,
  };

  try {
    const reservation = await Reservation.findById(_id);
    const viajeros = reservation.viajeros;
    const updatedReservation = await Reservation.findByIdAndUpdate(
      _id,
      { viajeros: [...viajeros, newGuest] },
      { new: true }
    );
    res.status(200).json({
      message: 'Datos de viajeros añadidos correctamente',
      updatedReservation,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: 'Error al añadir los datos de los viajeros', error });
  }
};
// Comprobar si esa fecha ya esta ocupada en la casa por

// ---------------------------------------------------------------------------
// Alta de reserva desde el backoffice (solo admin). NO envia ningun correo,
// ni de reserva ni de contrasena. Si el cliente no existe, se crea el usuario
// con una contrasena aleatoria (podra fijar una con "He olvidado mi contrasena").
// ---------------------------------------------------------------------------
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const nightsBetween = (checkIn, checkOut) => {
  const days = [];
  const end = new Date(`${checkOut}T00:00:00Z`);
  for (let d = new Date(`${checkIn}T00:00:00Z`); d < end; d.setUTCDate(d.getUTCDate() + 1)) {
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
};

export const createReservationBackoffice = async (req, res) => {
  const {
    houseId,
    userId,
    user: newUser,
    checkIn,
    checkOut,
    guests,
    totalPrice,
    comentarios,
    phone,
    pagado,
    accepted,
    needTowels,
    needBabyBed,
    needSheets,
    address,
    city,
    postalCode,
    country,
  } = req.body;

  // --- validacion
  if (!houseId) return res.status(400).json({ message: 'Falta la propiedad' });
  if (!DATE_RE.test(checkIn || '') || !DATE_RE.test(checkOut || '')) {
    return res.status(400).json({ message: 'Fechas no válidas (formato AAAA-MM-DD)' });
  }
  const busyDays = nightsBetween(checkIn, checkOut);
  if (busyDays.length === 0) {
    return res.status(400).json({ message: 'La salida debe ser posterior a la entrada' });
  }
  const guestsNum = Number(guests);
  const priceNum = Number(totalPrice);
  if (!Number.isFinite(guestsNum) || guestsNum < 1) {
    return res.status(400).json({ message: 'Número de huéspedes no válido' });
  }
  if (!Number.isFinite(priceNum) || priceNum < 0) {
    return res.status(400).json({ message: 'Precio no válido' });
  }

  let createdUserId = null;
  let houseLocked = false;
  try {
    const house = await House.findById(houseId).select('_id');
    if (!house) return res.status(404).json({ message: 'Propiedad no encontrada' });

    // --- cliente: existente o nuevo
    let client = null;
    if (userId) {
      client = await User.findById(userId);
      if (!client) return res.status(404).json({ message: 'Cliente no encontrado' });
    } else {
      const email = String(newUser?.email || '').trim().toLowerCase();
      const name = String(newUser?.name || '').trim();
      const surname = String(newUser?.surname || '').trim();
      if (!email || !name || !surname) {
        return res.status(400).json({ message: 'Para un cliente nuevo hacen falta nombre, apellido y email' });
      }
      client = await User.findOne({ email }).collation({ locale: 'en', strength: 2 });
      if (!client) {
        const randomPassword = crypto.randomBytes(24).toString('hex');
        client = await User.create({
          name,
          surname,
          email,
          phone: newUser?.phone || phone || undefined,
          password: await bcrypt.hash(randomPassword, 10),
        });
        createdUserId = client._id;
      }
    }

    // --- bloqueo atomico de las fechas (evita dobles reservas)
    const locked = await House.findOneAndUpdate(
      { _id: houseId, busyDays: { $nin: busyDays } },
      { $push: { busyDays: { $each: busyDays } } },
      { new: true }
    );
    if (!locked) {
      if (createdUserId) await User.findByIdAndDelete(createdUserId);
      return res.status(409).json({ message: 'La casa ya está reservada en alguna de esas fechas' });
    }
    houseLocked = true;

    const contactPhone = phone || client.phone || '-';
    const reservation = await Reservation.create({
      userId: client._id,
      houseId,
      busyDays,
      checkIn,
      checkOut,
      totalPrice: priceNum,
      guests: guestsNum,
      comentarios: comentarios || null,
      pagado: !!pagado,
      accepted: accepted !== false,
      phone: contactPhone,
      needTowels: !!needTowels,
      needBabyBed: !!needBabyBed,
      needSheets: !!needSheets,
      address: address || '-',
      city: city || '-',
      postalCode: postalCode || '-',
      country: country || '-',
    });

    await House.findByIdAndUpdate(houseId, { $push: { reservasId: reservation._id } });
    const userUpdate = { $push: { reservasId: reservation._id } };
    if (phone && !client.phone) userUpdate.phone = phone;
    await User.findByIdAndUpdate(client._id, userUpdate);

    return res.status(201).json({
      message: 'Reserva creada (sin envío de correos)',
      reservation,
      userCreated: !!createdUserId,
      userId: client._id,
    });
  } catch (error) {
    // deshacer lo hecho si algo falla a medias
    try {
      if (houseLocked) await House.findByIdAndUpdate(houseId, { $pull: { busyDays: { $in: busyDays } } });
      if (createdUserId) await User.findByIdAndDelete(createdUserId);
    } catch (_) {}
    console.error('[reserva backoffice]', error.message);
    return res.status(500).json({ message: 'Error al crear la reserva' });
  }
};
