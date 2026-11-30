import { Request, Response, NextFunction } from "express";
import { qrService } from "../services/qr.service.js";

export class QrController {
  async resolveQr(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { code } = req.params;
      const userAgent = req.headers["user-agent"];
      const referrer = req.headers["referer"] || req.headers["referrer"];

      const data = await qrService.resolveQr(code as string, {
        userAgent: typeof userAgent === "string" ? userAgent : undefined,
        referrer: typeof referrer === "string" ? referrer : undefined,
      });

      res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }
}

export const qrController = new QrController();
