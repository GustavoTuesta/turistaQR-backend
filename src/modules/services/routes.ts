import { Router } from "express";
import { serviceController } from "./controllers/service.controller.js";
import { validateQuery, validateParams } from "../../shared/middleware/validate.js";
import { serviceQuerySchema, serviceParamsSchema } from "./schemas/service.schema.js";

export const serviceRoutes = Router();

serviceRoutes.get(
  "/",
  validateQuery(serviceQuerySchema),
  serviceController.getServices
);

serviceRoutes.get(
  "/:slug",
  validateParams(serviceParamsSchema),
  serviceController.getServiceBySlug
);
