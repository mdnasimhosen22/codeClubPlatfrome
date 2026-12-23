import { Router } from 'express';
import validate from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/rbac.js';
import noticeController from '../controllers/notice.controller.js';
import { noticeCreateSchema, noticeUpdateSchema } from '../validators/content.validator.js';
import { paginationSchema } from '../validators/auth.validator.js';
import { z } from 'zod';

const router = Router();

// Public list (audience filtering supported)
router.get('/', validate({ query: paginationSchema.extend({ audience: z.string().optional(), wing: z.string().optional() }) }), noticeController.listNotices);

// Manage
router.use(authenticate());
router.post('/', requireRole('wing_lead'), validate({ body: noticeCreateSchema }), noticeController.createNotice);
router.patch('/:id', requireRole('wing_lead'), validate({ body: noticeUpdateSchema }), noticeController.updateNotice);
router.delete('/:id', requireRole('wing_lead'), noticeController.deleteNotice);

export default router;
