import { Router } from 'express';
import validate from '../middleware/validate.js';
import searchController from '../controllers/search.controller.js';
import { z } from 'zod';

const router = Router();

router.get('/', validate({ query: z.object({ q: z.string().min(1), limit: z.coerce.number().int().min(1).max(100).optional() }) }), searchController.search);

export default router;
