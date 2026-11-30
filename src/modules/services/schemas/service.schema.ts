import { z } from "zod";
import { paginationQuerySchema } from "../../../shared/schemas/pagination.js";

export const serviceQuerySchema = paginationQuerySchema.extend({
  district: z.string().optional(),
  stars: z.coerce.number().int().min(1).max(5).optional(),
  search: z.string().optional(),
});

export const serviceParamsSchema = z.object({
  slug: z.string().min(1, "Slug is required"),
});

export type ServiceQuery = z.infer<typeof serviceQuerySchema>;
export type ServiceParams = z.infer<typeof serviceParamsSchema>;
