import { z } from 'zod';

/** Shared pagination query schema (page/limit). */
export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

/** Generic search query. */
export const searchSchema = paginationSchema.extend({
  q: z.string().trim().optional(),
});

const passwordRule = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password must be at most 72 characters')
  .regex(/[a-z]/, 'Password must contain a lowercase letter')
  .regex(/[A-Z]/, 'Password must contain an uppercase letter')
  .regex(/[0-9]/, 'Password must contain a number');

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(120),
  email: z.string().trim().email('Invalid email address').toLowerCase(),
  studentId: z
    .string()
    .trim()
    .min(3, 'Student ID must be at least 3 characters')
    .regex(/^[a-zA-Z0-9-_]+$/, 'Student ID may only contain letters, numbers, dashes and underscores'),
  batch: z.string().trim().max(20).optional().default(''),
  session: z.string().trim().max(40).optional().default(''),
  phone: z
    .string()
    .trim()
    .refine((v) => v === '' || /^[0-9+\-\s()]{6,20}$/.test(v), 'Invalid phone number')
    .optional()
    .default(''),
  password: passwordRule,
});

export const loginSchema = z.object({
  email: z.string().trim().email('Invalid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export const verifyEmailSchema = z.object({
  token: z.string().min(10, 'Invalid token'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Invalid email address').toLowerCase(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10, 'Invalid token'),
  password: passwordRule,
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: passwordRule,
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  bio: z.string().max(600).optional(),
  skills: z.array(z.string().trim().max(40)).max(30).optional(),
  batch: z.string().trim().max(20).optional(),
  session: z.string().trim().max(40).optional(),
  phone: z.string().trim().max(20).optional(),
  links: z
    .object({
      github: z.string().trim().url().optional().or(z.literal('')),
      codeforces: z.string().trim().max(60).optional().or(z.literal('')),
      leetcode: z.string().trim().max(60).optional().or(z.literal('')),
      linkedin: z.string().trim().url().optional().or(z.literal('')),
      website: z.string().trim().url().optional().or(z.literal('')),
    })
    .optional(),
  privacy: z
    .object({
      email: z.enum(['public', 'members', 'private']).optional(),
      phone: z.enum(['public', 'members', 'private']).optional(),
      studentId: z.enum(['public', 'members', 'private']).optional(),
    })
    .optional(),
});

export default {
  registerSchema,
  loginSchema,
  verifyEmailSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  updateProfileSchema,
  paginationSchema,
  searchSchema,
};
