import { Router } from 'express';
import { requireAdmin } from '../middleware/auth.middleware.js';
import { getContact, getBrand, getLegal, getAllSettings, updateSettings } from '../controllers/settings.controller.js';
import { rawImageBody, uploadBrandImage, uploadErrorHandler } from '../controllers/brand.controller.js';

const router = Router();

router.get('/contact', getContact);
router.get('/brand', getBrand);
router.get('/legal/:doc', getLegal);
router.get('/all', requireAdmin, getAllSettings);
router.put('/', requireAdmin, updateSettings);
// Envio de imagenes de marca: cuerpo binario (no JSON). requireAdmin va ANTES de leer el cuerpo.
router.post('/upload/:kind', requireAdmin, rawImageBody, uploadErrorHandler, uploadBrandImage);

export default router;
