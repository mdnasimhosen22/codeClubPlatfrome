import { Router } from 'express';
import validate from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/rbac.js';
import resourceController from '../controllers/resource.controller.js';
import { z } from 'zod';
import { paginationSchema } from '../validators/auth.validator.js';

const router = Router();

router.get('/', validate({ query: paginationSchema.extend({ wing: z.string().optional(), type: z.string().optional(), level: z.string().optional(), q: z.string().optional() }) }), resourceController.listResources);
router.get('/roadmaps', validate({ query: z.object({ wing: z.string().optional() }) }), resourceController.listRoadmaps);

router.post('/', authenticate(), requireRole('wing_lead'), resourceController.createResource);
router.post('/roadmaps', authenticate(), requireRole('wing_lead'), resourceController.createRoadmap);
router.patch('/:id', authenticate(), requireRole('wing_lead'), resourceController.updateResource);
router.delete('/:id', authenticate(), requireRole('wing_lead'), resourceController.deleteResource);

export default router;
