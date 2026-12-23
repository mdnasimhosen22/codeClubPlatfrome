import { z } from 'zod';

export const wingCreateSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/).optional(),
  tagline: z.string().trim().max(160).optional(),
  description: z.string().max(5000).optional(),
  logo: z.object({ url: z.string(), public_id: z.string().optional() }).optional(),
  cover: z.object({ url: z.string(), public_id: z.string().optional() }).optional(),
  leadId: z.string().optional().nullable(),
  coLeadIds: z.array(z.string()).optional(),
  isActive: z.boolean().optional(),
  enabledTabs: z
    .array(z.enum(['overview', 'events', 'resources', 'problems', 'projects', 'members', 'leaderboard', 'gallery']))
    .optional(),
  social: z.array(z.object({ label: z.string(), url: z.string() })).optional(),
});

export const wingUpdateSchema = wingCreateSchema.partial();

export const wingDecideSchema = z.object({
  userId: z.string().min(1, 'userId is required'),
  decision: z.enum(['approve', 'reject']),
});

export const wingSlugParam = z.object({
  slug: z.string().min(1),
});

export default { wingCreateSchema, wingUpdateSchema, wingDecideSchema, wingSlugParam };
