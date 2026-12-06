import { Request, Response, NextFunction } from "express";
import { AppError, ForbiddenError, UnauthorizedError } from "../errors/app-error.js";
import { AdminJwtPayload, verifyAdminJwt } from "../utils/jwt.js";

export const ADMIN_COOKIE_NAME = "turistaqr_admin_token";

export interface AuthenticatedRequest extends Request {
  adminUser?: AdminJwtPayload;
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  if (!cookieHeader) {
    return {};
  }

  const cookies: Record<string, string> = {};
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const value = part.slice(idx + 1).trim();
    if (key) {
      cookies[key] = decodeURIComponent(value);
    }
  }
  return cookies;
}

export function extractBearerOrCookieToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === "string" && authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }

  const cookies = parseCookies(req.headers.cookie);
  return cookies[ADMIN_COOKIE_NAME] || null;
}

export function requireAdmin(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): void {
  const token = extractBearerOrCookieToken(req);
  if (!token) {
    next(new UnauthorizedError("Authentication required"));
    return;
  }

  const payload = verifyAdminJwt(token);
  if (!payload) {
    next(new UnauthorizedError("Invalid or expired authentication token"));
    return;
  }

  if (payload.role !== "ADMIN") {
    next(new ForbiddenError("Admin privileges required"));
    return;
  }

  req.adminUser = payload;
  next();
}

const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const MAX_LOGIN_ATTEMPTS = 15;
const WINDOW_MS = 15 * 60 * 1000;

export function loginRateLimiter(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const key = req.ip || "unknown";
  const now = Date.now();
  const entry = loginAttempts.get(key);

  if (!entry || entry.resetAt <= now) {
    loginAttempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
    next();
    return;
  }

  if (entry.count >= MAX_LOGIN_ATTEMPTS) {
    next(
      new AppError(
        "Too many login attempts. Please try again later.",
        429,
        "RATE_LIMITED"
      )
    );
    return;
  }

  entry.count += 1;
  next();
}

export function resetLoginRateLimiter(): void {
  loginAttempts.clear();
}
