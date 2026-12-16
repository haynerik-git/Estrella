import mongoose from 'mongoose';
import House from '../models/house.model.js';
import User from '../models/user.model.js';
import { saveHouseImage, cleanupHouseFiles, HOUSE_IMAGE_MAX } from '../libs/houseUploads.js';
export const getAllHouses = async (req, res) => {
  try {
    const houses = await House.find().populate('owner').populate('reservasId');
    res.status(200).json(houses);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener las casas', error });
  }
};

export const createNewPropertie = async (req, res) => {
  try {
    const newHouse = await House.create(req.body);

    const userOwnerUpdate = await User.findByIdAndUpdate(
      { _id: req.body.owner },
      { $push: { propertysId: newHouse._id } },
      { new: true }
    );
    res
      .status(200)
      .json({ newHouse, userOwnerUpdate, message: 'Casa creada con éxito' });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Error al crear la casa', error });
  }
};

export const createDbHouses = async (req, res) => {
  try {
    const houses = await House.insertMany(req.body);
    res.status(200).json(houses);
  } catch (error) {
    res.status(500).json({ message: 'Error al crear las casas', error });
  }
};

// Borra de disco las fotos que ya no usa ninguna villa (en segundo plano, sin bloquear la respuesta)
const cleanupUnusedPhotos = () =>
  House.find({}, 'images')
    .lean()
    .then((all) => cleanupHouseFiles(all.flatMap((h) => h.images || [])))
    .catch((e) => console.error('[houses] limpieza:', e?.message));

// Subida de UNA foto de villa (cuerpo binario). Devuelve su URL publica.
export const uploadHouseImage = async (req, res) => {
  try {
    const buf = req.body;
    if (!Buffer.isBuffer(buf) || !buf.length) return res.status(400).json({ message: 'No se recibió ninguna imagen' });
    if (buf.length > HOUSE_IMAGE_MAX) return res.status(413).json({ message: 'La imagen supera el máximo de 8 MB' });
    const url = await saveHouseImage(buf);
    if (!url) return res.status(415).json({ message: 'Formato no válido. Use JPG, PNG o WebP.' });
    return res.status(200).json({ url });
  } catch (error) {
    console.error('[houses] error al subir foto:', error?.message);
    return res.status(500).json({ message: 'No se pudo guardar la imagen' });
  }
};

export const deletePropertie = async (req, res) => {
  const { id } = req.params;
  try {
    const house = await House.findByIdAndDelete(id);

    const userOwnerUpdate = await User.findByIdAndUpdate(
      { _id: house.owner },
      { $pull: { propertysId: house._id } },
      { new: true }
    );

    res
      .status(200)
      .json({ house, userOwnerUpdate, message: 'Casa eliminada con éxito' });
    cleanupUnusedPhotos();
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar la casa', error });
  }
};

export const editProperty = async (req, res) => {
  const { id } = req.params;
  try {
    const house = await House.findByIdAndUpdate({ _id: id }, req.body, {
      new: true,
    });
    console.log(house, 'house');
    res.status(200).json({ house, message: 'Casa editada con éxito' });
    cleanupUnusedPhotos();
  } catch (error) {
    res.status(500).json({ message: 'Error al editar la casa', error });
  }
};

// Vacia el calendario de ocupacion (busyDays) de una propiedad. No toca las reservas.
export const clearBusyDays = async (req, res) => {
  const { id } = req.params;
  try {
    const house = await House.findByIdAndUpdate(id, { $set: { busyDays: [] } }, { new: true });
    if (!house) return res.status(404).json({ message: 'Casa no encontrada' });
    res.status(200).json({ house, message: 'Calendario vaciado con éxito' });
  } catch (error) {
    res.status(500).json({ message: 'Error al vaciar el calendario' });
  }
};

// Orden manual de las villas en la home: recibe la lista completa de ids en el orden deseado.
export const setHouseOrder = async (req, res) => {
  try {
    const ids = req.body?.ids;
    if (!Array.isArray(ids) || ids.length === 0 || ids.length > 2000) {
      return res.status(400).json({ message: 'Lista de propiedades no válida' });
    }
    const clean = ids.map((id) => String(id));
    if (new Set(clean).size !== clean.length || !clean.every((id) => mongoose.isValidObjectId(id))) {
      return res.status(400).json({ message: 'Lista de propiedades no válida' });
    }
    const result = await House.bulkWrite(
      clean.map((id, index) => ({ updateOne: { filter: { _id: id }, update: { $set: { order: index } } } }))
    );
    res.status(200).json({ message: 'Orden guardado', updated: result?.modifiedCount ?? clean.length });
  } catch (error) {
    console.error('[houses] error al guardar el orden:', error?.message);
    res.status(500).json({ message: 'No se pudo guardar el orden' });
  }
};
