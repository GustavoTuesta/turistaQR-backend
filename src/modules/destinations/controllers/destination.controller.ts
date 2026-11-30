import { Request, Response, NextFunction } from "express";
import { destinationService } from "../services/destination.service.js";

export class DestinationController {
  async getWelcome(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await destinationService.getWelcome(req.params.id as string);
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async getDashboard(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const destination = (req.query.destination as string) || "lima";
      const data = await destinationService.getDashboard(destination);
      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }
}

export const destinationController = new DestinationController();
