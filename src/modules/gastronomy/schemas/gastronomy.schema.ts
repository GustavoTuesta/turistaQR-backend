import { z } from "zod";
import { paginationQuerySchema } from "../../../shared/schemas/pagination.js";

export const gastronomyQuerySchema = paginationQuerySchema.extend({
  category: z.string().optional(),
  search: z.string().optional(),
});

export const gastronomyParamsSchema = z.object({
  slug: z.string().min(1, "Slug is required"),
});

export type GastronomyQuery = z.infer<typeof gastronomyQuerySchema>;
export type GastronomyParams = z.infer<typeof gastronomyParamsSchema>;
