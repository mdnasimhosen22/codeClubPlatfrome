import { Router } from 'express';
import validate from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/rbac.js';
import eventController from '../controllers/event.controller.js';
import { eventCreateSchema, eventUpdateSchema, eventSlugParam } from '../validators/event.validator.js';
import { paginationSchema } from '../validators/auth.validator.js';
import { z } from 'zod';

const router = Router();

// Public
router.get('/', validate({
  query: paginationSchema.extend({
    wing: z.string().optional(),
    type: z.string().optional(),
    status: z.string().optional(),
    upcoming: z.string().optional(),
  }),
}), eventController.listEvents);
router.get('/:slug', validate({ params: eventSlugParam }), eventController.getEvent);

// Authenticated: register / cancel
router.use(authenticate());
router.post('/:slug/register', validate({ params: eventSlugParam }), eventController.register);
router.post('/:slug/cancel', validate({ params: eventSlugParam }), eventController.cancelRegistration);

// Manage: wing_lead+ (own wing scope enforced in service) or officers
router.post('/', requireRole('wing_lead'), validate({ body: eventCreateSchema }), eventController.createEvent);
router.patch('/:slug', requireRole('wing_lead'), validate({ params: eventSlugParam, body: eventUpdateSchema }), eventController.updateEvent);
router.delete('/:slug', requireRole('wing_lead'), validate({ params: eventSlugParam }), eventController.deleteEvent);

// Registrations management + export
router.get('/:slug/registrations', requireRole('wing_lead'), validate({ params: eventSlugParam, query: paginationSchema.extend({ status: z.string().optional() }) }), eventController.listRegistrations);
router.get('/:slug/registrations/export', requireRole('wing_lead'), validate({ params: eventSlugParam }), eventController.exportRegistrations);

export default router;
