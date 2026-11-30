import { Request, Response, NextFunction } from "express";
import { reviewService } from "../services/review.service.js";
import { ReviewQuery, CreateReviewBody } from "../schemas/review.schema.js";

export class ReviewController {
  async getReviews(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await reviewService.getReviews(req.query as unknown as ReviewQuery);
      res.status(200).json({
        success: true,
        data: result.data,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  }

  async createReview(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const review = await reviewService.createReview(req.body as CreateReviewBody);
      res.status(201).json({
        success: true,
        data: review,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const reviewController = new ReviewController();
