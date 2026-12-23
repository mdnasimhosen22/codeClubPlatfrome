import { Router } from 'express';
import validate from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole, requireWingManager } from '../middleware/rbac.js';
import wingController from '../controllers/wing.controller.js';
import { Wing } from '../models/Wing.js';
import {
  wingCreateSchema,
  wingUpdateSchema,
  wingDecideSchema,
  wingSlugParam,
} from '../validators/wing.validator.js';
import { paginationSchema } from '../validators/auth.validator.js';

const router = Router();

// ----- Public -----
router.get('/', wingController.listWings);

// NOTE: "/my" must be declared before "/:slug" so it isn't swallowed.
router.get('/my', authenticate(), wingController.myWings);

router.get('/:slug', validate({ params: wingSlugParam }), wingController.getWing);
router.get('/:slug/overview', validate({ params: wingSlugParam }), wingController.getWingOverview);
router.get('/:slug/members', validate({ params: wingSlugParam, query: paginationSchema }), wingController.listMembers);

// ----- Authenticated member actions -----
router.post('/:slug/join', authenticate(), validate({ params: wingSlugParam }), wingController.joinWing);

// ----- Manage: wing lead/co-lead or club officers -----
router.patch('/:slug', authenticate(), requireWingManager(Wing), validate({ params: wingSlugParam, body: wingUpdateSchema }), wingController.updateWing);
router.delete('/:slug', authenticate(), requireRole('secretary'), validate({ params: wingSlugParam }), wingController.deleteWing);
router.get('/:slug/requests', authenticate(), requireWingManager(Wing), validate({ params: wingSlugParam }), wingController.listJoinRequests);
router.patch('/:slug/join', authenticate(), requireWingManager(Wing), validate({ params: wingSlugParam, body: wingDecideSchema }), wingController.decideJoin);

// ----- Admin-only: create wing -----
router.post('/', authenticate(), requireRole('secretary'), validate({ body: wingCreateSchema }), wingController.createWing);

export default router;
