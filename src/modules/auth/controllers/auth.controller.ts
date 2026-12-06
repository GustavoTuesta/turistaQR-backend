import { Request, Response, NextFunction } from "express";
import {
  ADMIN_COOKIE_NAME,
  AuthenticatedRequest,
} from "../../../shared/middleware/auth.js";
import { authService } from "../services/auth.service.js";

const COOKIE_MAX_AGE_MS = 8 * 60 * 60 * 1000;

export class AuthController {
  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await authService.login(req.body);
      const isProd = process.env.NODE_ENV === "production";

      res.cookie(ADMIN_COOKIE_NAME, result.accessToken, {
        httpOnly: true,
        sameSite: "lax",
        secure: isProd,
        maxAge: COOKIE_MAX_AGE_MS,
        path: "/",
      });

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async logout(_req: Request, res: Response): Promise<void> {
    res.clearCookie(ADMIN_COOKIE_NAME, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    });

    res.status(200).json({
      success: true,
      data: { loggedOut: true },
    });
  }

  async me(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const userId = req.adminUser?.sub;
      if (!userId) {
        res.status(401).json({
          success: false,
          error: { code: "UNAUTHORIZED", message: "Authentication required" },
        });
        return;
      }

      const profile = await authService.getProfile(userId);
      res.status(200).json({
        success: true,
        data: profile,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const authController = new AuthController();
