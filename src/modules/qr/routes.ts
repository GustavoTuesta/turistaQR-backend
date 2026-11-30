import { Router } from "express";
import { qrController } from "./controllers/qr.controller.js";
import { validateParams } from "../../shared/middleware/validate.js";
import { qrParamsSchema } from "./schemas/qr.schema.js";

export const qrRoutes = Router();

qrRoutes.get(
  "/:code",
  validateParams(qrParamsSchema),
  qrController.resolveQr
);
