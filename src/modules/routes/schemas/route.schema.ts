import { z } from "zod";
import { paginationQuerySchema } from "../../../shared/schemas/pagination.js";

export const routeQuerySchema = paginationQuerySchema.extend({
  difficulty: z.enum(["Baja", "Moderada", "Alta"]).optional(),
  type: z.string().optional(),
  search: z.string().optional(),
});

export const routeParamsSchema = z.object({
  slug: z.string().min(1, "Slug is required"),
});

export type RouteQuery = z.infer<typeof routeQuerySchema>;
export type RouteParams = z.infer<typeof routeParamsSchema>;
