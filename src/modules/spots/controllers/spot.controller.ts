import { Request, Response, NextFunction } from "express";
import { spotService } from "../services/spot.service.js";
import { SpotQuery } from "../schemas/spot.schema.js";

export class SpotController {
  async getSpots(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await spotService.getSpots(req.query as unknown as SpotQuery);
      res.status(200).json({
        success: true,
        data: result.data,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  }

  async getSpotBySlug(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await spotService.getSpotBySlug(req.params.slug as string);
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }
}

export const spotController = new SpotController();
