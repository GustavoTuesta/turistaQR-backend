import { Router, Request, Response, NextFunction } from "express";
import multer from "multer";
import { BadRequestError } from "../../shared/errors/app-error.js";
import { requireAdmin } from "../../shared/middleware/auth.js";
import {
  validateBody,
  validateParams,
} from "../../shared/middleware/validate.js";
import { adminController } from "./controllers/admin.controller.js";
import {
  createDishSchema,
  createHotelSchema,
  createQrCodeSchema,
  createRestaurantSchema,
  createRouteSchema,
  createSpotSchema,
  sectionKeyParamSchema,
  updateDestinationSchema,
  updateDishSchema,
  updateHotelSchema,
  updateQrCodeSchema,
  updateRecommendationSchema,
  updateRestaurantSchema,
  updateReviewSchema,
  updateRouteSchema,
  updateSpotSchema,
  upsertSectionSchema,
  uuidParamSchema,
} from "./schemas/admin.schema.js";

const multerUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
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
          return next(
            new BadRequestError("File size exceeds 5MB limit", "BAD_REQUEST")
          );
        }
        return next(new BadRequestError(err.message, "BAD_REQUEST"));
      }
      return next(err);
    }
    next();
  });
}

export const adminRoutes = Router();

// Every admin route requires a verified ADMIN JWT
adminRoutes.use(requireAdmin);

adminRoutes.get("/overview", adminController.getOverview);

adminRoutes.post("/media/upload", uploadMiddleware, adminController.uploadMedia);

// Destinations & Dashboard Sections
adminRoutes.get("/destinations", adminController.listDestinations);
adminRoutes.patch(
  "/destinations/:id",
  validateParams(uuidParamSchema),
  validateBody(updateDestinationSchema),
  adminController.updateDestination
);

adminRoutes.get("/sections", adminController.listSections);
adminRoutes.put(
  "/sections/:sectionKey",
  validateParams(sectionKeyParamSchema),
  validateBody(upsertSectionSchema),
  adminController.upsertSection
);

// Spots
adminRoutes.get("/spots", adminController.listSpots);
adminRoutes.post(
  "/spots",
  validateBody(createSpotSchema),
  adminController.createSpot
);
adminRoutes.patch(
  "/spots/:id",
  validateParams(uuidParamSchema),
  validateBody(updateSpotSchema),
  adminController.updateSpot
);
adminRoutes.delete(
  "/spots/:id",
  validateParams(uuidParamSchema),
  adminController.deleteSpot
);

// Restaurants
adminRoutes.get("/restaurants", adminController.listRestaurants);
adminRoutes.post(
  "/restaurants",
  validateBody(createRestaurantSchema),
  adminController.createRestaurant
);
adminRoutes.patch(
  "/restaurants/:id",
  validateParams(uuidParamSchema),
  validateBody(updateRestaurantSchema),
  adminController.updateRestaurant
);
adminRoutes.delete(
  "/restaurants/:id",
  validateParams(uuidParamSchema),
  adminController.deleteRestaurant
);

// Gastronomy Dishes
adminRoutes.get("/gastronomy", adminController.listDishes);
adminRoutes.post(
  "/gastronomy",
  validateBody(createDishSchema),
  adminController.createDish
);
adminRoutes.patch(
  "/gastronomy/:id",
  validateParams(uuidParamSchema),
  validateBody(updateDishSchema),
  adminController.updateDish
);
adminRoutes.delete(
  "/gastronomy/:id",
  validateParams(uuidParamSchema),
  adminController.deleteDish
);

// Routes
adminRoutes.get("/routes", adminController.listRoutes);
adminRoutes.post(
  "/routes",
  validateBody(createRouteSchema),
  adminController.createRoute
);
adminRoutes.patch(
  "/routes/:id",
  validateParams(uuidParamSchema),
  validateBody(updateRouteSchema),
  adminController.updateRoute
);
adminRoutes.delete(
  "/routes/:id",
  validateParams(uuidParamSchema),
  adminController.deleteRoute
);

// Services / Hotels
adminRoutes.get("/services", adminController.listHotels);
adminRoutes.post(
  "/services",
  validateBody(createHotelSchema),
  adminController.createHotel
);
adminRoutes.patch(
  "/services/:id",
  validateParams(uuidParamSchema),
  validateBody(updateHotelSchema),
  adminController.updateHotel
);
adminRoutes.delete(
  "/services/:id",
  validateParams(uuidParamSchema),
  adminController.deleteHotel
);

// Recommendations moderation
adminRoutes.get("/recommendations", adminController.listRecommendations);
adminRoutes.patch(
  "/recommendations/:id",
  validateParams(uuidParamSchema),
  validateBody(updateRecommendationSchema),
  adminController.updateRecommendation
);
adminRoutes.delete(
  "/recommendations/:id",
  validateParams(uuidParamSchema),
  adminController.deleteRecommendation
);

// Reviews moderation
adminRoutes.get("/reviews", adminController.listReviews);
adminRoutes.patch(
  "/reviews/:id",
  validateParams(uuidParamSchema),
  validateBody(updateReviewSchema),
  adminController.updateReview
);
adminRoutes.delete(
  "/reviews/:id",
  validateParams(uuidParamSchema),
  adminController.deleteReview
);

// QR Codes
adminRoutes.get("/qr-codes", adminController.listQrCodes);
adminRoutes.post(
  "/qr-codes",
  validateBody(createQrCodeSchema),
  adminController.createQrCode
);
adminRoutes.patch(
  "/qr-codes/:id",
  validateParams(uuidParamSchema),
  validateBody(updateQrCodeSchema),
  adminController.updateQrCode
);
adminRoutes.delete(
  "/qr-codes/:id",
  validateParams(uuidParamSchema),
  adminController.deleteQrCode
);
