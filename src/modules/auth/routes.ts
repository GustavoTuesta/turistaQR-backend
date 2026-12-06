import { Router } from "express";
import {
  loginRateLimiter,
  requireAdmin,
} from "../../shared/middleware/auth.js";
import { validateBody } from "../../shared/middleware/validate.js";
import { authController } from "./controllers/auth.controller.js";
import { loginSchema } from "./schemas/auth.schema.js";

export const authRoutes = Router();

authRoutes.post(
  "/login",
  loginRateLimiter,
  validateBody(loginSchema),
  authController.login
);

authRoutes.post("/logout", authController.logout);

authRoutes.get("/me", requireAdmin, authController.me);
