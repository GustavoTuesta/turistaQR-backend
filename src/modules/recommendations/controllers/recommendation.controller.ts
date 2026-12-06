import { Request, Response, NextFunction } from "express";
import { BadRequestError } from "../../../shared/errors/app-error.js";
import { uploadToS3, saveToLocalStorage } from "../../../shared/utils/s3-upload.js";
import { recommendationService } from "../services/recommendation.service.js";

export class RecommendationController {
  async uploadMedia(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.file) {
        throw new BadRequestError("No file uploaded", "BAD_REQUEST");
      }

      let url: string;
      if (process.env.STORAGE_DRIVER === "local") {
        url = await saveToLocalStorage({
          buffer: req.file.buffer,
          originalName: req.file.originalname,
          mimeType: req.file.mimetype,
        });
      } else {
        try {
          url = await uploadToS3({
            buffer: req.file.buffer,
            originalName: req.file.originalname,
            mimeType: req.file.mimetype,
          });
        } catch (error: any) {
          const isCredentialsError =
            error?.name === "CredentialsProviderError" ||
            error?.name === "InvalidAccessKeyId" ||
            error?.Code === "InvalidAccessKeyId" ||
            error?.name === "NoCredentialsError" ||
            error?.name === "AccessDenied" ||
            error?.message?.includes("Could not load credentials") ||
            error?.message?.includes("Access Key Id");

          if (isCredentialsError) {
            console.warn(`[RecommendationController] S3 credentials unavailable (${error?.name || error?.Code || error?.message}), falling back to local disk storage.`);
            url = await saveToLocalStorage({
              buffer: req.file.buffer,
              originalName: req.file.originalname,
              mimeType: req.file.mimetype,
            });
          } else {
            throw error;
          }
        }
      }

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

  async toggleLike(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = String(req.params.id);
      const headerIdentifier = req.headers["x-user-identifier"];
      const resolvedIdentifier =
        req.body?.userIdentifier ||
        (Array.isArray(headerIdentifier) ? headerIdentifier[0] : headerIdentifier) ||
        req.ip ||
        "anonymous";
      const action = req.body?.action;

      const result = await recommendationService.toggleLike(
        id,
        String(resolvedIdentifier),
        action
      );

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const recommendationController = new RecommendationController();
