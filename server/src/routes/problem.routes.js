import { Router } from 'express';
import validate from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/rbac.js';
import problemController from '../controllers/problem.controller.js';
import { problemCreateSchema, problemUpdateSchema } from '../validators/problem.validator.js';
import { paginationSchema } from '../validators/auth.validator.js';
import { z } from 'zod';

const router = Router();

// Optional auth so solved/bookmark state is attached when logged in.
const optionalAuth = authenticate({ optional: true });

const listQuery = paginationSchema.extend({
  q: z.string().optional(),
  difficulty: z.string().optional(),
  platform: z.string().optional(),
  tags: z.string().optional(),
  wing: z.string().optional(),
  status: z.enum(['solved', 'unsolved', 'all']).optional(),
});

// Public (fixed routes before /:id)
router.get('/', optionalAuth, validate({ query: listQuery }), problemController.listProblems);
router.get('/daily', problemController.getDailyProblem);

// Auth: bookmarks + progress
router.get('/bookmarks', authenticate(), validate({ query: paginationSchema }), problemController.listBookmarks);
router.get('/progress', authenticate(), problemController.getProgress);

// Manage
router.post('/', authenticate(), requireRole('secretary'), validate({ body: problemCreateSchema }), problemController.createProblem);

// Problem detail + actions
router.get('/:id', optionalAuth, problemController.getProblem);
router.patch('/:id', authenticate(), requireRole('secretary'), validate({ body: problemUpdateSchema }), problemController.updateProblem);
router.delete('/:id', authenticate(), requireRole('secretary'), problemController.deleteProblem);

router.post('/:id/solve', authenticate(), problemController.markSolved);
router.delete('/:id/solve', authenticate(), problemController.unmarkSolved);
router.post('/:id/bookmark', authenticate(), problemController.toggleBookmark);

router.get('/:id/comments', problemController.listComments);
router.post('/:id/comments', authenticate(), validate({ body: z.object({ body: z.string().min(1).max(5000), parent: z.string().optional(), isEditorial: z.boolean().optional() }) }), problemController.addComment);

export default router;
