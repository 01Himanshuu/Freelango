import { z } from "zod";

export const searchQuerySchema = z.object({
  q: z.string().trim().min(1).max(500).optional(),

  maxPrice: z
    .string()
    .optional()
    .transform((v) => (v ? parseInt(v) : undefined))
    .pipe(z.number().min(0).optional()),

  city: z.string().trim().max(100).optional(),

  category: z.string().trim().max(100).optional(),

  sort: z
    .enum(["relevance", "rating", "price_asc", "price_desc"])
    .default("relevance"),

  page: z
    .string()
    .optional()
    .transform((v) => Math.max(1, parseInt(v ?? "1")))
    .pipe(z.number().min(1)),

  limit: z
    .string()
    .optional()
    .transform((v) => Math.min(20, parseInt(v ?? "10")))
    .pipe(z.number().min(1).max(20)),
});

export type SearchQuery = z.infer<typeof searchQuerySchema>;
