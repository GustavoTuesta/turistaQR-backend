import { Router } from "express";
import { destinationController } from "./controllers/destination.controller.js";
import { validateParams, validateQuery } from "../../shared/middleware/validate.js";
import { welcomeParamsSchema, dashboardQuerySchema } from "./schemas/destination.schema.js";

export const destinationRoutes = Router();
export const dashboardRoutes = Router();

destinationRoutes.get(
  "/:id/welcome",
  validateParams(welcomeParamsSchema),
  destinationController.getWelcome
);

dashboardRoutes.get(
  "/",
  validateQuery(dashboardQuerySchema),
  destinationController.getDashboard
);
