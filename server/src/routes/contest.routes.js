import { Router } from 'express';
import validate from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/rbac.js';
import contestController from '../controllers/contest.controller.js';
import { contestCreateSchema, resultsUploadSchema } from '../validators/problem.validator.js';
import { paginationSchema } from '../validators/auth.validator.js';
import { z } from 'zod';

const router = Router();

// Public
router.get('/', validate({ query: paginationSchema.extend({ wing: z.string().optional(), status: z.string().optional() }) }), contestController.listContests);
router.get('/:slug', authenticate({ optional: true }), contestController.getContest);
router.get('/:slug/standings', contestController.getStandings);

// Authenticated
router.post('/:slug/register', authenticate(), contestController.register);

// Manage
router.post('/', authenticate(), requireRole('secretary'), validate({ body: contestCreateSchema }), contestController.createContest);
router.post('/:slug/results', authenticate(), requireRole('secretary'), validate({ body: resultsUploadSchema }), contestController.uploadResults);

export default router;
