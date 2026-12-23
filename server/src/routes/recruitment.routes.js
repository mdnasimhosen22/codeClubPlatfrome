import { Router } from 'express';
import validate from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/rbac.js';
import recruitmentController from '../controllers/recruitment.controller.js';
import { z } from 'zod';

const router = Router();

router.get('/', recruitmentController.listDrives);

router.post('/', authenticate(), requireRole('secretary'), validate({ body: z.object({ title: z.string().min(2), description: z.string().optional(), opensAt: z.coerce.date(), closesAt: z.coerce.date() }) }), recruitmentController.createDrive);

router.post('/:driveId/apply', authenticate(), validate({ body: z.object({ firstChoice: z.string().optional(), secondChoice: z.string().optional(), skills: z.array(z.string()).optional(), motivation: z.string().optional(), experience: z.string().optional() }) }), recruitmentController.apply);

router.get('/:driveId/applications', authenticate(), requireRole('secretary'), recruitmentController.listApplications);
router.patch('/applications/:id/status', authenticate(), requireRole('secretary'), validate({ body: z.object({ status: z.enum(['pending', 'shortlisted', 'interview', 'accepted', 'rejected']), interviewTime: z.coerce.date().optional(), notes: z.string().optional() }) }), recruitmentController.setApplicationStatus);

export default router;
