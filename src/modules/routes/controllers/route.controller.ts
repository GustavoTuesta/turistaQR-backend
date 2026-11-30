import { Request, Response, NextFunction } from "express";
import { routeService } from "../services/route.service.js";
import { RouteQuery } from "../schemas/route.schema.js";

export class RouteController {
  async getRoutes(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await routeService.getRoutes(req.query as unknown as RouteQuery);
      res.status(200).json({
        success: true,
        data: result.data,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  }

  async getRouteBySlug(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await routeService.getRouteBySlug(req.params.slug as string);
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }
}

export const routeController = new RouteController();
