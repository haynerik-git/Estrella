import { sendMailFromContact } from '../libs/mailing.js';
import House from '../models/house.model.js';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const DAY = 86400000;

// Noches entre entrada y salida (sin incluir el dia de salida), formato yyyy-MM-dd
const nightsBetween = (checkIn, checkOut) => {
  const out = [];
  for (let t = Date.parse(`${checkIn}T00:00:00Z`); t < Date.parse(`${checkOut}T00:00:00Z`); t += DAY) {
    out.push(new Date(t).toISOString().slice(0, 10));
  }
  return out;
};

export const sendMailFromContactForm = async (req, res) => {
  const { name, surname, checkIn, checkOut, houseId } = req.body;
  try {
    // Fechas opcionales: si llegan, se validan contra las reservas existentes
    if (checkIn || checkOut) {
      if (!DATE_RE.test(checkIn || '') || !DATE_RE.test(checkOut || '') || checkOut <= checkIn) {
        return res.status(400).json({ message: 'Invalid dates' });
      }
      const nights = nightsBetween(checkIn, checkOut);
      if (!houseId || nights.length > 400) {
        return res.status(400).json({ message: 'Invalid dates' });
      }
      const house = await House.findById(houseId).select('busyDays title');
      if (!house) return res.status(404).json({ message: 'Property not found' });
      const busy = new Set(house.busyDays || []);
      if (nights.some((d) => busy.has(d))) {
        return res.status(409).json({
          message: 'The selected dates include days that are already booked. Please choose other dates.',
        });
      }
    }
    await sendMailFromContact(req.body);
    return res.status(200).json({
      message: `Thank you ${name} ${surname} for contacting us! We will get back to you as soon as posible.`,
    });
  } catch (error) {
    console.error('[mail] error al enviar:', error.code, error.responseCode, error.message);
    return res.status(500).json({ message: 'Error sending email' });
  }
};
