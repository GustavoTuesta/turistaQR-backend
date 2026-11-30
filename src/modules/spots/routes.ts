import { Router } from "express";
import { spotController } from "./controllers/spot.controller.js";
import { validateQuery, validateParams } from "../../shared/middleware/validate.js";
import { spotQuerySchema, spotParamsSchema } from "./schemas/spot.schema.js";

export const spotRoutes = Router();

spotRoutes.get(
  "/",
  validateQuery(spotQuerySchema),
  spotController.getSpots
);

spotRoutes.get(
  "/:slug",
  validateParams(spotParamsSchema),
  spotController.getSpotBySlug
);
