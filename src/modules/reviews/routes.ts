import { Router } from "express";
import { reviewController } from "./controllers/review.controller.js";
import { validateQuery, validateBody } from "../../shared/middleware/validate.js";
import { reviewQuerySchema, createReviewBodySchema } from "./schemas/review.schema.js";

export const reviewRoutes = Router();

reviewRoutes.get(
  "/",
  validateQuery(reviewQuerySchema),
  reviewController.getReviews
);

reviewRoutes.post(
  "/",
  validateBody(createReviewBodySchema),
  reviewController.createReview
);
