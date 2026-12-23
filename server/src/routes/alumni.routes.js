import { Router } from 'express';
import validate from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/rbac.js';
import alumniController from '../controllers/alumni.controller.js';
import { z } from 'zod';

const router = Router();

router.get('/', validate({ query: z.object({ batch: z.string().optional(), mentorship: z.string().optional() }) }), alumniController.listAlumni);

router.post('/', authenticate(), requireRole('secretary'), alumniController.createAlumni);
router.patch('/:id', authenticate(), requireRole('secretary'), alumniController.updateAlumni);
router.delete('/:id', authenticate(), requireRole('secretary'), alumniController.deleteAlumni);

export default router;
