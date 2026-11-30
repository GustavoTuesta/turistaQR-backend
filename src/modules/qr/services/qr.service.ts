import { prisma } from "../../../shared/database/prisma.js";
import { NotFoundError } from "../../../shared/errors/app-error.js";

export class QrService {
  async resolveQr(code: string, telemetry?: { userAgent?: string; referrer?: string }) {
    const qrCode = await prisma.qrCode.findUnique({
      where: { code },
    });

    if (!qrCode || !qrCode.isActive) {
      throw new NotFoundError(`QR code '${code}' not found or inactive`);
    }

    const [updated] = await Promise.all([
      prisma.qrCode.update({
        where: { id: qrCode.id },
        data: { scanCount: { increment: 1 } },
      }),
      prisma.qrScan.create({
        data: {
          qrCodeId: qrCode.id,
          userAgent: telemetry?.userAgent || null,
          referrer: telemetry?.referrer || null,
        },
      }),
    ]);

    return {
      targetType: updated.targetType,
      targetSlug: updated.targetSlug,
      redirectUrl: updated.redirectUri,
      redirectUri: updated.redirectUri,
      plaqueLocation: updated.plaqueLocation,
      scanCount: updated.scanCount,
    };
  }
}

export const qrService = new QrService();
