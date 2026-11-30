import { Router, Request, Response, NextFunction } from "express";
import multer from "multer";
import { BadRequestError } from "../../shared/errors/app-error.js";
import { validateBody, validateQuery } from "../../shared/middleware/validate.js";
import { recommendationController } from "./controllers/recommendation.controller.js";
import {
  createRecommendationSchema,
  queryRecommendationsSchema,
} from "./schemas/recommendation.schema.js";

const multerUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (_req, file, cb) => {
    const allowedMimeTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedMimeTypes.includes(file.mimetype)) {
      return cb(
        new BadRequestError(
          "Unsupported file type. Only JPEG, PNG, and WebP are allowed",
          "BAD_REQUEST"
        )
      );
    }
    cb(null, true);
  },
});

function uploadMiddleware(req: Request, res: Response, next: NextFunction): void {
  multerUpload.single("file")(req, res, (err: any) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
          return next(new BadRequestError("File size exceeds 5MB limit", "BAD_REQUEST"));
        }
        return next(new BadRequestError(err.message, "BAD_REQUEST"));
      }
      return next(err);
    }
    next();
  });
}

export const recommendationRoutes = Router();

recommendationRoutes.post(
  "/upload",
  uploadMiddleware,
  recommendationController.uploadMedia
);

recommendationRoutes.post(
  "/",
  validateBody(createRecommendationSchema),
  recommendationController.create
);

recommendationRoutes.get(
  "/",
  validateQuery(queryRecommendationsSchema),
  recommendationController.getAll
);
