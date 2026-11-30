import { z } from "zod";
import { paginationQuerySchema } from "../../../shared/schemas/pagination.js";

export const reviewQuerySchema = paginationQuerySchema.extend({
  targetType: z.string().min(1, "Target type is required"),
  targetSlug: z.string().min(1, "Target slug is required"),
});

export const createReviewBodySchema = z.object({
  targetType: z.string().min(1, "Target type is required"),
  targetSlug: z.string().min(1, "Target slug is required"),
  rating: z
    .number({
      required_error: "Rating is required",
      invalid_type_error: "Rating must be a number",
    })
    .int("Rating must be an integer")
    .min(1, "Rating must be at least 1")
    .max(5, "Rating cannot exceed 5"),
  comment: z
    .string({ required_error: "Comment is required" })
    .min(1, "Comment cannot be empty")
    .max(500, "Comment cannot exceed 500 characters"),
  authorName: z.string().max(100).optional().default("Anónimo"),
});

export type ReviewQuery = z.infer<typeof reviewQuerySchema>;
export type CreateReviewBody = z.infer<typeof createReviewBodySchema>;
