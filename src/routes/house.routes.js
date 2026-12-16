import { Router } from 'express';
import { requireAdmin } from '../middleware/auth.middleware.js';
import {
  createNewPropertie,
  getAllHouses,
  deletePropertie,
  editProperty,
  clearBusyDays,
  setHouseOrder,
  uploadHouseImage,
} from '../controllers/house.controller.js';

import { rawImageBody, uploadErrorHandler } from '../controllers/brand.controller.js';

const router = Router();

router.get('/all-houses', getAllHouses);

router.post('/new-house', createNewPropertie);

router.delete('/delete-house/:id', deletePropertie);

router.post('/edit-house/:id', editProperty);

router.post('/clear-busy-days/:id', requireAdmin, clearBusyDays);

router.put('/order', requireAdmin, setHouseOrder);

// Foto de villa: cuerpo binario. requireAdmin va ANTES de leer el cuerpo.
router.post('/upload-image', requireAdmin, rawImageBody, uploadErrorHandler, uploadHouseImage);

export default router;
