import { Router } from 'express';
import validate from '../middleware/validate.js';
import leaderboardController from '../controllers/leaderboard.controller.js';
import { z } from 'zod';

const router = Router();

router.get('/', validate({
  query: z.object({
    scope: z.enum(['overall', 'wing', 'monthly']).optional(),
    wingId: z.string().optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
  }),
}), leaderboardController.leaderboard);

export default router;
