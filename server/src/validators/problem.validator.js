import { z } from 'zod';
import { PROBLEM_DIFFICULTIES, PROBLEM_PLATFORMS } from '../utils/constants.js';

export const problemCreateSchema = z.object({
  title: z.string().trim().min(2).max(200),
  externalUrl: z.string().url(),
  platform: z.enum(PROBLEM_PLATFORMS),
  tags: z.array(z.string().trim().max(40)).optional(),
  difficulty: z.enum(PROBLEM_DIFFICULTIES).optional(),
  rating: z.number().int().min(800).max(3500).optional().nullable(),
  wing: z.string().optional().nullable(),
  points: z.number().int().min(0).optional().nullable(),
});

export const problemUpdateSchema = problemCreateSchema.partial();

export const contestCreateSchema = z
  .object({
    title: z.string().trim().min(2).max(200),
    slug: z.string().trim().min(2).max(120).regex(/^[a-z0-9-]+$/).optional(),
    description: z.string().max(10000).optional(),
    start: z.coerce.date(),
    end: z.coerce.date(),
    externalUrl: z.string().url().optional().or(z.literal('')),
    problems: z.array(z.object({ label: z.string().optional(), title: z.string().optional(), url: z.string().optional() })).optional(),
    rules: z.string().optional(),
    wing: z.string().optional().nullable(),
    isTeam: z.boolean().optional(),
    pointsRule: z.record(z.coerce.number()).optional(),
  })
  .refine((d) => d.end > d.start, { message: 'end must be after start', path: ['end'] });

export const resultsUploadSchema = z.object({
  entries: z
    .array(
      z.object({
        studentId: z.string().min(1),
        rank: z.coerce.number().int().min(1).optional().nullable(),
        score: z.coerce.number().optional().nullable(),
      }),
    )
    .min(1),
});

export default { problemCreateSchema, problemUpdateSchema, contestCreateSchema, resultsUploadSchema };
