import { Request, Response, NextFunction } from "express";
import { gastronomyService } from "../services/gastronomy.service.js";
import { GastronomyQuery } from "../schemas/gastronomy.schema.js";

export class GastronomyController {
  async getDishes(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await gastronomyService.getDishes(req.query as unknown as GastronomyQuery);
      res.status(200).json({
        success: true,
        data: result.data,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  }

  async getDishBySlug(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await gastronomyService.getDishBySlug(req.params.slug as string);
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }
}

export const gastronomyController = new GastronomyController();
