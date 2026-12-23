import { Router } from 'express';
import validate from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import notificationController from '../controllers/notification.controller.js';
import { paginationSchema } from '../validators/auth.validator.js';

const router = Router();

router.use(authenticate());

router.get('/', validate({ query: paginationSchema }), notificationController.listNotifications);
router.get('/unread-count', notificationController.unreadCount);
router.patch('/read-all', notificationController.markRead);
router.patch('/:id/read', notificationController.markRead);

export default router;
