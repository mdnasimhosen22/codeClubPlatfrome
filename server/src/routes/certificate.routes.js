import { Router } from 'express';
import validate from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/rbac.js';
import certificateController from '../controllers/certificate.controller.js';
import { z } from 'zod';

const router = Router();

// Public: verify + download PDF
router.get('/verify/:certId', certificateController.verify);
router.get('/:certId/pdf', certificateController.downloadPdf);

// Member
router.get('/my', authenticate(), certificateController.myCertificates);

// Manage
router.post('/', authenticate(), requireRole('secretary'), validate({
  body: z.object({
    userId: z.string(),
    eventId: z.string().optional().nullable(),
    type: z.enum(['participation', 'winner', 'volunteer', 'speaker']).optional(),
    title: z.string().optional(),
  }),
}), certificateController.issue);
router.post('/bulk/:eventId', authenticate(), requireRole('secretary'), validate({ body: z.object({ type: z.string().optional() }) }), certificateController.bulkIssue);
router.post('/:certId/revoke', authenticate(), requireRole('secretary'), certificateController.revoke);

export default router;
