import { Router } from 'express';
import validate from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/rbac.js';
import attendanceController from '../controllers/attendance.controller.js';
import { z } from 'zod';
import { paginationSchema } from '../validators/auth.validator.js';

const router = Router();

router.use(authenticate());

// Member: scan QR token
router.post('/scan', validate({ body: z.object({ eventId: z.string(), token: z.string().min(1) }) }), attendanceController.scan);
// Member: my attendance
router.get('/my', attendanceController.myAttendance);

// Organiser: rotating token + manual mark + reports
router.get('/token/:eventId', requireRole('wing_lead'), attendanceController.getToken);
router.post('/:eventId/mark', requireRole('wing_lead'), validate({ body: z.object({ userId: z.string() }) }), attendanceController.mark);
router.get('/event/:eventId', requireRole('wing_lead'), validate({ query: paginationSchema }), attendanceController.listEventAttendance);
router.get('/event/:eventId/rate', requireRole('wing_lead'), attendanceController.getRate);

export default router;
