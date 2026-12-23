import { Router } from 'express';
import validate from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/rbac.js';
import blogController from '../controllers/blog.controller.js';
import { z } from 'zod';
import { paginationSchema } from '../validators/auth.validator.js';

const router = Router();

router.get('/', validate({ query: paginationSchema.extend({ status: z.string().optional(), q: z.string().optional() }) }), blogController.listBlogs);
router.get('/:slug', blogController.getBlog);

router.post('/', authenticate(), validate({ body: z.object({ title: z.string().min(2), content: z.string().min(1), cover: z.any().optional(), tags: z.array(z.string()).optional() }) }), blogController.submitBlog);
router.post('/:slug/like', authenticate(), blogController.toggleLike);

// Moderate (moderator+ can approve blog)
router.patch('/:slug/status', authenticate(), requireRole('moderator'), validate({ body: z.object({ status: z.enum(['pending', 'published', 'rejected']), rejectReason: z.string().optional() }) }), blogController.setStatus);

export default router;
