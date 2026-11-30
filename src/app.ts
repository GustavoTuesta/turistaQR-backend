import dotenv from "dotenv";
dotenv.config();

import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import { prisma } from "./shared/database/prisma.js";
import { errorHandler } from "./shared/middleware/error-handler.js";
import { NotFoundError } from "./shared/errors/app-error.js";
import { apiRouter } from "./routes.js";

export const app = express();

// Security and utility middleware
app.use(cors());
app.use(express.json({ limit: "1mb" }));

// Health inspection probe (REQ-PLAT-001)
app.get("/health", async (_req: Request, res: Response) => {
  try {
    // Check core persistence connectivity
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({
      status: "ok",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    });
  } catch (error) {
    res.status(503).json({
      status: "degraded",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    });
  }
});

// Domain modules API routes
app.use("/api/v1", apiRouter);

// Fallback 404 handler for unregistered routes
app.use((req: Request, _res: Response, next: NextFunction) => {
  next(new NotFoundError(`Cannot ${req.method} ${req.path}`));
});

// Centralized error handling middleware
app.use(errorHandler);
