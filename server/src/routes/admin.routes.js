import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/rbac.js';
import validate from '../middleware/validate.js';
import adminController from '../controllers/admin.controller.js';
import { z } from 'zod';

const router = Router();

// All admin routes require president-level access (president + superadmin).
router.use(authenticate(), requireRole('president'));

router.get('/stats', adminController.getStats);
router.get('/activity-logs', validate({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    action: z.string().optional(),
    actor: z.string().optional(),
    entityType: z.string().optional(),
  }),
}), adminController.getActivityLogs);

router.get('/settings', adminController.getSettings);
router.patch('/settings', adminController.updateSettings);

export default router;
