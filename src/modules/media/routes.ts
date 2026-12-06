import express, { Router } from "express";
import path from "node:path";
import { ALLOWED_MEDIA_PREFIXES } from "../../shared/utils/s3-upload.js";

export const mediaRoutes = Router();

for (const prefix of ALLOWED_MEDIA_PREFIXES) {
  mediaRoutes.use(
    `/${prefix}`,
    express.static(path.resolve(process.cwd(), "uploads", prefix))
  );
}
