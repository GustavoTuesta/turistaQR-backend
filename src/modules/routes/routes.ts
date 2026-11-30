import { Router } from "express";
import { routeController } from "./controllers/route.controller.js";
import { validateQuery, validateParams } from "../../shared/middleware/validate.js";
import { routeQuerySchema, routeParamsSchema } from "./schemas/route.schema.js";

export const routeRoutes = Router();

routeRoutes.get(
  "/",
  validateQuery(routeQuerySchema),
  routeController.getRoutes
);

routeRoutes.get(
  "/:slug",
  validateParams(routeParamsSchema),
  routeController.getRouteBySlug
);
