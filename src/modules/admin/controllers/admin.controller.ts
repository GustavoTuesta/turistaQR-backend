import { Request, Response, NextFunction } from "express";
import { BadRequestError } from "../../../shared/errors/app-error.js";
import {
  sanitizeMediaPrefix,
  uploadMediaAsset,
} from "../../../shared/utils/s3-upload.js";
import { adminService } from "../services/admin.service.js";

function handleAsync<T>(
  fn: (req: Request) => Promise<{ status?: number; data?: T } | void>
) {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result = await fn(req);
      if (!result) {
        res.status(204).send();
        return;
      }
      res.status(result.status ?? 200).json({
        success: true,
        data: result.data,
      });
    } catch (error) {
      next(error);
    }
  };
}

export const adminController = {
  getOverview: handleAsync(async () => ({
    data: await adminService.getOverview(),
  })),

  uploadMedia: handleAsync(async (req) => {
    if (!req.file) {
      throw new BadRequestError("No file uploaded", "BAD_REQUEST");
    }

    const rawPrefix =
      typeof req.query.prefix === "string"
        ? req.query.prefix
        : typeof req.body?.prefix === "string"
          ? req.body.prefix
          : "spots";

    const url = await uploadMediaAsset({
      buffer: req.file.buffer,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      prefix: sanitizeMediaPrefix(rawPrefix),
    });

    return { status: 201, data: { url } };
  }),

  // Destinations & Sections
  listDestinations: handleAsync(async () => ({
    data: await adminService.listDestinations(),
  })),

  updateDestination: handleAsync(async (req) => ({
    data: await adminService.updateDestination(String(req.params.id), req.body),
  })),

  listSections: handleAsync(async (req) => ({
    data: await adminService.listSections(
      typeof req.query.destinationId === "string"
        ? req.query.destinationId
        : undefined
    ),
  })),

  upsertSection: handleAsync(async (req) => ({
    data: await adminService.upsertSection(
      String(req.params.sectionKey),
      req.body,
      typeof req.query.destinationId === "string"
        ? req.query.destinationId
        : undefined
    ),
  })),

  // Spots
  listSpots: handleAsync(async () => ({
    data: await adminService.listSpots(),
  })),

  createSpot: handleAsync(async (req) => ({
    status: 201,
    data: await adminService.createSpot(req.body),
  })),

  updateSpot: handleAsync(async (req) => ({
    data: await adminService.updateSpot(String(req.params.id), req.body),
  })),

  deleteSpot: handleAsync(async (req) => {
    await adminService.deleteSpot(String(req.params.id));
  }),

  // Restaurants
  listRestaurants: handleAsync(async () => ({
    data: await adminService.listRestaurants(),
  })),

  createRestaurant: handleAsync(async (req) => ({
    status: 201,
    data: await adminService.createRestaurant(req.body),
  })),

  updateRestaurant: handleAsync(async (req) => ({
    data: await adminService.updateRestaurant(String(req.params.id), req.body),
  })),

  deleteRestaurant: handleAsync(async (req) => {
    await adminService.deleteRestaurant(String(req.params.id));
  }),

  // Gastronomy Dishes
  listDishes: handleAsync(async () => ({
    data: await adminService.listDishes(),
  })),

  createDish: handleAsync(async (req) => ({
    status: 201,
    data: await adminService.createDish(req.body),
  })),

  updateDish: handleAsync(async (req) => ({
    data: await adminService.updateDish(String(req.params.id), req.body),
  })),

  deleteDish: handleAsync(async (req) => {
    await adminService.deleteDish(String(req.params.id));
  }),

  // Routes
  listRoutes: handleAsync(async () => ({
    data: await adminService.listRoutes(),
  })),

  createRoute: handleAsync(async (req) => ({
    status: 201,
    data: await adminService.createRoute(req.body),
  })),

  updateRoute: handleAsync(async (req) => ({
    data: await adminService.updateRoute(String(req.params.id), req.body),
  })),

  deleteRoute: handleAsync(async (req) => {
    await adminService.deleteRoute(String(req.params.id));
  }),

  // Services / Hotels
  listHotels: handleAsync(async () => ({
    data: await adminService.listHotels(),
  })),

  createHotel: handleAsync(async (req) => ({
    status: 201,
    data: await adminService.createHotel(req.body),
  })),

  updateHotel: handleAsync(async (req) => ({
    data: await adminService.updateHotel(String(req.params.id), req.body),
  })),

  deleteHotel: handleAsync(async (req) => {
    await adminService.deleteHotel(String(req.params.id));
  }),

  // Recommendations, Reviews, QR Codes
  listRecommendations: handleAsync(async () => ({
    data: await adminService.listRecommendations(),
  })),

  updateRecommendation: handleAsync(async (req) => ({
    data: await adminService.updateRecommendation(
      String(req.params.id),
      req.body.status
    ),
  })),

  deleteRecommendation: handleAsync(async (req) => {
    await adminService.deleteRecommendation(String(req.params.id));
  }),

  listReviews: handleAsync(async () => ({
    data: await adminService.listReviews(),
  })),

  updateReview: handleAsync(async (req) => ({
    data: await adminService.updateReview(
      String(req.params.id),
      req.body.isApproved
    ),
  })),

  deleteReview: handleAsync(async (req) => {
    await adminService.deleteReview(String(req.params.id));
  }),

  listQrCodes: handleAsync(async () => ({
    data: await adminService.listQrCodes(),
  })),

  createQrCode: handleAsync(async (req) => ({
    status: 201,
    data: await adminService.createQrCode(req.body),
  })),

  updateQrCode: handleAsync(async (req) => ({
    data: await adminService.updateQrCode(String(req.params.id), req.body),
  })),

  deleteQrCode: handleAsync(async (req) => {
    await adminService.deleteQrCode(String(req.params.id));
  }),
};
