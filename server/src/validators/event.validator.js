import { z } from 'zod';
import { EVENT_TYPES, EVENT_STATUS } from '../utils/constants.js';

// Base object schema (kept separate so `.partial()` works for updates).
const eventBaseSchema = z.object({
  title: z.string().trim().min(2).max(200),
  slug: z.string().trim().min(2).max(120).regex(/^[a-z0-9-]+$/).optional(),
  type: z.enum(EVENT_TYPES).optional(),
  description: z.string().max(20000).optional(),
  banner: z.object({ url: z.string(), public_id: z.string().optional() }).optional(),
  start: z.coerce.date(),
  end: z.coerce.date(),
  venue: z.string().trim().max(200).optional(),
  onlineLink: z.string().trim().url().optional().or(z.literal('')),
  speakers: z.array(z.object({ name: z.string(), role: z.string().optional(), link: z.string().optional() })).optional(),
  wing: z.string().optional().nullable(),
  capacity: z.number().int().min(0).optional(),
  registrationDeadline: z.coerce.date().optional().nullable(),
  status: z.enum(EVENT_STATUS).optional(),
});

export const eventCreateSchema = eventBaseSchema.refine((d) => d.end > d.start, {
  message: 'end must be after start',
  path: ['end'],
});

export const eventUpdateSchema = eventBaseSchema.partial().refine(
  (d) => (d.start && d.end ? d.end > d.start : true),
  { message: 'end must be after start', path: ['end'] },
);

export const eventSlugParam = z.object({ slug: z.string().min(1) });

export default { eventCreateSchema, eventUpdateSchema, eventSlugParam };
