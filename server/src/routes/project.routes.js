import { Router } from 'express';
import validate from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/rbac.js';
import projectController from '../controllers/project.controller.js';
import { z } from 'zod';
import { paginationSchema } from '../validators/auth.validator.js';

const router = Router();

const projectBodySchema = z.object({
  title: z.string().min(2),
  description: z.string().min(1),
  techStack: z.array(z.string()).optional(),
  github: z.string().optional(),
  liveUrl: z.string().optional(),
  screenshots: z.array(z.any()).optional(),
  teamMembers: z.array(z.any()).optional(),
  wing: z.string().optional().nullable(),
  kind: z.enum(['task', 'submission']).optional(),
  srs: z.object({ url: z.string(), name: z.string().optional(), public_id: z.string().optional() }).optional().nullable(),
  taskRef: z.string().optional().nullable(),
  status: z.enum(['pending', 'approved', 'rejected']).optional(),
});

router.get('/', validate({ query: paginationSchema.extend({ wing: z.string().optional(), tech: z.string().optional(), year: z.string().optional(), featured: z.string().optional(), status: z.string().optional(), kind: z.string().optional() }) }), projectController.listProjects);
router.get('/:slug', projectController.getProject);
router.get('/:id/submissions', projectController.listSubmissions);

router.post('/', authenticate(), validate({ body: projectBodySchema }), projectController.createProject);

router.patch('/:slug/status', authenticate(), requireRole('moderator'), validate({ body: z.object({ status: z.enum(['pending', 'approved', 'rejected']), rejectReason: z.string().optional(), featured: z.boolean().optional() }) }), projectController.setStatus);
router.patch('/:slug', authenticate(), requireRole('moderator'), projectController.updateProject);
router.delete('/:slug', authenticate(), requireRole('moderator'), projectController.deleteProject);

export default router;
