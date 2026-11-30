import { Request, Response, NextFunction } from "express";
import { BadRequestError } from "../../../shared/errors/app-error.js";
import { uploadToS3 } from "../../../shared/utils/s3-upload.js";
import { recommendationService } from "../services/recommendation.service.js";

export class RecommendationController {
  async uploadMedia(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.file) {
        throw new BadRequestError("No file uploaded", "BAD_REQUEST");
      }

      const url = await uploadToS3({
        buffer: req.file.buffer,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
      });

      res.status(201).json({
        success: true,
        data: { url },
      });
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const recommendation = await recommendationService.create(req.body);
      res.status(201).json({
        success: true,
        data: recommendation,
      });
    } catch (error) {
      next(error);
    }
  }

  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await recommendationService.findAll(req.query as any);
      res.status(200).json({
        success: true,
        data: result.data,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const recommendationController = new RecommendationController();
