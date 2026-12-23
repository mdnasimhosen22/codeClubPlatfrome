import { z } from 'zod';

export const noticeCreateSchema = z.object({
  title: z.string().trim().min(2).max(200),
  body: z.string().max(10000).optional(),
  attachments: z.array(z.object({ name: z.string().optional(), url: z.string() })).optional(),
  audience: z.enum(['all', 'wing']).optional(),
  wing: z.string().optional().nullable(),
  pinned: z.boolean().optional(),
  expiry: z.coerce.date().optional().nullable(),
});

export const noticeUpdateSchema = noticeCreateSchema.partial();

export const galleryCreateSchema = z.object({
  title: z.string().trim().min(2).max(160),
  description: z.string().max(2000).optional(),
  event: z.string().optional().nullable(),
  cover: z.object({ url: z.string() }).optional(),
});

export const photoAddSchema = z.object({
  photos: z
    .array(
      z.object({
        url: z.string().url(),
        public_id: z.string().optional(),
        caption: z.string().max(300).optional(),
      }),
    )
    .min(1),
});

export const committeeCreateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  position: z.string().trim().min(2).max(120),
  type: z.enum(['committee', 'advisor']).optional(),
  wing: z.string().optional().nullable(),
  photo: z.object({ url: z.string() }).optional(),
  links: z.object({ email: z.string().optional(), github: z.string().optional(), linkedin: z.string().optional() }).optional(),
  bio: z.string().max(1000).optional(),
  year: z.number().int().min(2000).max(2100),
  order: z.number().int().optional(),
});

export const committeeUpdateSchema = committeeCreateSchema.partial();

export default { noticeCreateSchema, noticeUpdateSchema, galleryCreateSchema, photoAddSchema, committeeCreateSchema, committeeUpdateSchema };
