import { Router } from 'express';
import validate from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/rbac.js';
import userController from '../controllers/user.controller.js';
import { updateProfileSchema, paginationSchema } from '../validators/auth.validator.js';
import { z } from 'zod';

const router = Router();

router.use(authenticate());

// Self profile
router.get('/me', userController.getProfileSelf);
router.patch('/me', validate({ body: updateProfileSchema }), userController.updateProfile);

// Roles catalogue (useful for admin UI)
router.get('/roles', userController.listRoles);

// Admin-only user management
router.get('/', requireRole('secretary'), validate({ query: paginationSchema.extend({ q: z.string().optional(), role: z.string().optional(), status: z.string().optional() }) }), userController.listUsers);
router.patch('/:id/approve', requireRole('secretary'), userController.approveUser);
router.patch('/:id/reject', requireRole('secretary'), userController.rejectUser);
router.patch('/:id/role', requireRole('president'), userController.changeRole);
router.patch('/:id', requireRole('secretary'), userController.adminUpdateUser);
router.delete('/:id', requireRole('president'), userController.adminDeleteUser);

// Public profile (authenticated viewers; privacy applied in service)
router.get('/:id', userController.getProfile);

export default router;
