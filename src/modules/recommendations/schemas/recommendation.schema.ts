import { z } from "zod";

export const createRecommendationSchema = z.object({
  authorName: z
    .string({ required_error: "authorName is required" })
    .trim()
    .min(1, "authorName is required")
    .max(100, "authorName cannot exceed 100 characters"),
  placeName: z
    .string({ required_error: "placeName is required" })
    .trim()
    .min(1, "placeName is required")
    .max(150, "placeName cannot exceed 150 characters"),
  message: z
    .string({ required_error: "message is required" })
    .trim()
    .min(10, "message must be at least 10 characters")
    .max(1000, "message cannot exceed 1000 characters"),
  destinationId: z
    .string()
    .uuid("destinationId must be a valid UUID")
    .optional(),
  imageUrls: z
    .array(
      z.string().refine(
        (val) => val.startsWith("http://") || val.startsWith("https://") || val.startsWith("/"),
        { message: "Each imageUrl must be a valid URL or path" }
      )
    )
    .max(3, "Cannot upload more than 3 images")
    .optional()
    .default([]),
});

export type CreateRecommendationInput = z.infer<typeof createRecommendationSchema>;

export const queryRecommendationsSchema = z.object({
  page: z.coerce
    .number({ invalid_type_error: "Page must be a number" })
    .int("Page must be an integer")
    .min(1, "Page must be at least 1")
    .default(1),
  limit: z.coerce
    .number({ invalid_type_error: "Limit must be a number" })
    .int("Limit must be an integer")
    .min(1, "Limit must be at least 1")
    .max(50, "Limit cannot exceed 50")
    .default(10),
  destination: z
    .string()
    .uuid("destination must be a valid UUID")
    .optional(),
  search: z
    .string()
    .trim()
    .optional(),
  userIdentifier: z
    .string()
    .trim()
    .optional(),
});

export type QueryRecommendationsInput = z.infer<typeof queryRecommendationsSchema>;

export const toggleLikeSchema = z.object({
  userIdentifier: z.string().trim().min(1).max(100).optional(),
  action: z.enum(["like", "unlike"]).optional(),
});

export type ToggleLikeInput = z.infer<typeof toggleLikeSchema>;
