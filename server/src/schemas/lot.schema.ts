import { z } from 'zod';

const lotCategorySchema = z.enum(['pets', 'tech', 'household', 'other']);
const lotStatusSchema = z.enum(['active', 'closed']);

export const createLotSchema = z.object({
  title: z.string().trim().min(2, 'Title must be at least 2 characters').max(120),
  description: z
    .string()
    .trim()
    .min(5, 'Description must be at least 5 characters')
    .max(1000),
  category: lotCategorySchema,
  imageUrl: z.string().trim().min(1, 'Image URL is required'),
  startingPrice: z.number().positive('Starting price must be greater than 0'),
});

export const updateLotSchema = createLotSchema
    .partial()
    .extend({
        status: lotStatusSchema.optional(),
        currentPrice: z
            .number()
            .positive('Current price must be greater than 0')
            .optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: 'At least one field must be provided for update',
    });

export const lotIdParamSchema = z.object({
    id: z.coerce.number().int().positive('ID must be a positive integer'),
});

export const listLotsQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(10),
    category: lotCategorySchema.optional(),
    status: lotStatusSchema.optional(),
    search: z.string().trim().min(1).optional(),
    sortBy: z.enum(['id', 'title', 'startingPrice', 'currentPrice']).default('id'),
    order: z.enum(['asc', 'desc']).default('asc'),
});