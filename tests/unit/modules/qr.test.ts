import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import { app } from "../../../src/app.js";
import { prisma } from "../../../src/shared/database/prisma.js";

describe("QR Module", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("GET /api/v1/qr/:code (REQ-QR-001 & REQ-QR-002)", () => {
    it("should return HTTP 200, target info, increment scanCount, and write QrScan record", async () => {
      vi.spyOn(prisma.qrCode, "findUnique").mockResolvedValue({
        id: "uuid-qr-1",
        code: "QR-LIMA-001",
        targetType: "spot",
        targetSlug: "catedral-de-lima",
        redirectUri: "https://turistaqr.pe/spots/catedral-de-lima",
        plaqueLocation: "Atrio principal de la Catedral",
        scanCount: 42,
        isActive: true,
      } as any);

      const updateSpy = vi.spyOn(prisma.qrCode, "update").mockResolvedValue({
        id: "uuid-qr-1",
        code: "QR-LIMA-001",
        targetType: "spot",
        targetSlug: "catedral-de-lima",
        redirectUri: "https://turistaqr.pe/spots/catedral-de-lima",
        plaqueLocation: "Atrio principal de la Catedral",
        scanCount: 43,
        isActive: true,
      } as any);

      const scanCreateSpy = vi.spyOn(prisma.qrScan, "create").mockResolvedValue({
        id: "scan-uuid-1",
        qrCodeId: "uuid-qr-1",
        scannedAt: new Date(),
        userAgent: "SupertestAgent",
        referrer: null,
      } as any);

      const response = await request(app)
        .get("/api/v1/qr/QR-LIMA-001")
        .set("User-Agent", "SupertestAgent");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual({
        targetType: "spot",
        targetSlug: "catedral-de-lima",
        redirectUrl: "https://turistaqr.pe/spots/catedral-de-lima",
        redirectUri: "https://turistaqr.pe/spots/catedral-de-lima",
        plaqueLocation: "Atrio principal de la Catedral",
        scanCount: 43,
      });

      expect(updateSpy).toHaveBeenCalledWith({
        where: { id: "uuid-qr-1" },
        data: { scanCount: { increment: 1 } },
      });

      expect(scanCreateSpy).toHaveBeenCalledWith({
        data: {
          qrCodeId: "uuid-qr-1",
          userAgent: "SupertestAgent",
          referrer: null,
        },
      });
    });

    it("should return HTTP 404 when QR code does not exist", async () => {
      vi.spyOn(prisma.qrCode, "findUnique").mockResolvedValue(null);

      const response = await request(app).get("/api/v1/qr/QR-INVALID-999");

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe("NOT_FOUND");
    });

    it("should return HTTP 404 when QR code is inactive", async () => {
      vi.spyOn(prisma.qrCode, "findUnique").mockResolvedValue({
        id: "uuid-qr-inactive",
        code: "QR-INACTIVE",
        isActive: false,
      } as any);

      const response = await request(app).get("/api/v1/qr/QR-INACTIVE");

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe("NOT_FOUND");
    });
  });
});
