import { z } from "zod";
import { paginationQuerySchema } from "../../../shared/schemas/pagination.js";

export const spotQuerySchema = paginationQuerySchema.extend({
  cityId: z.string().optional(),
  category: z.string().optional(),
  district: z.string().optional(),
  search: z.string().optional(),
});

export const spotParamsSchema = z.object({
  slug: z.string().min(1, "Slug is required"),
});

export type SpotQuery = z.infer<typeof spotQuerySchema>;
export type SpotParams = z.infer<typeof spotParamsSchema>;
