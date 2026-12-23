import { Router } from 'express';
import validate from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/rbac.js';
import galleryController from '../controllers/gallery.controller.js';
import { galleryCreateSchema, photoAddSchema } from '../validators/content.validator.js';
import { paginationSchema } from '../validators/auth.validator.js';
import { z } from 'zod';

const router = Router();

// Public
router.get('/', validate({ query: paginationSchema.extend({ event: z.string().optional() }) }), galleryController.listAlbums);
router.get('/:id', galleryController.getAlbum);

// Manage: officers only
router.use(authenticate());
router.post('/', requireRole('secretary'), validate({ body: galleryCreateSchema }), galleryController.createAlbum);
router.post('/:id/photos', requireRole('secretary'), validate({ body: photoAddSchema }), galleryController.addPhotos);
router.delete('/photos/:photoId', requireRole('secretary'), galleryController.deletePhoto);

export default router;
