import { Request, Response, NextFunction } from "express";
import { serviceService } from "../services/service.service.js";
import { ServiceQuery } from "../schemas/service.schema.js";

export class ServiceController {
  async getServices(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await serviceService.getServices(req.query as unknown as ServiceQuery);
      res.status(200).json({
        success: true,
        data: result.data,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  }

  async getServiceBySlug(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await serviceService.getServiceBySlug(req.params.slug as string);
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }
}

export const serviceController = new ServiceController();
