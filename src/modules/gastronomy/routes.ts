import { Router } from "express";
import { gastronomyController } from "./controllers/gastronomy.controller.js";
import { validateQuery, validateParams } from "../../shared/middleware/validate.js";
import { gastronomyQuerySchema, gastronomyParamsSchema } from "./schemas/gastronomy.schema.js";

export const gastronomyRoutes = Router();

gastronomyRoutes.get(
  "/",
  validateQuery(gastronomyQuerySchema),
  gastronomyController.getDishes
);

gastronomyRoutes.get(
  "/:slug",
  validateParams(gastronomyParamsSchema),
  gastronomyController.getDishBySlug
);
