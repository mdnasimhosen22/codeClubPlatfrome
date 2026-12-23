import { Router } from 'express';
import validate from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/rbac.js';
import committeeController from '../controllers/committee.controller.js';
import { committeeCreateSchema, committeeUpdateSchema } from '../validators/content.validator.js';
import { z } from 'zod';

const router = Router();

// Public
router.get('/', validate({ query: z.object({ year: z.coerce.number().optional(), type: z.string().optional() }) }), committeeController.listCommittee);
router.get('/years', committeeController.listYears);

// Manage: officers only
router.use(authenticate());
router.post('/', requireRole('secretary'), validate({ body: committeeCreateSchema }), committeeController.createMember);
router.patch('/:id', requireRole('secretary'), validate({ body: committeeUpdateSchema }), committeeController.updateMember);
router.delete('/:id', requireRole('secretary'), committeeController.deleteMember);

export default router;
