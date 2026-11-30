import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import { app } from "../../src/app.js";
import { prisma } from "../../src/shared/database/prisma.js";
import * as s3UploadUtil from "../../src/shared/utils/s3-upload.js";

describe("Recommendations Integration Test Suite (Task 4.1)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("POST /api/v1/recommendations/upload", () => {
    it("should successfully upload an image and return public S3 URL", async () => {
      vi.spyOn(s3UploadUtil, "uploadToS3").mockResolvedValue(
        "https://turistaqr-assets-574317420991.s3.us-east-1.amazonaws.com/recommendations/integration-test.jpg"
      );

      const res = await request(app)
        .post("/api/v1/recommendations/upload")
        .attach("file", Buffer.from("dummy-image-binary"), {
          filename: "miraflores-sunset.jpg",
          contentType: "image/jpeg",
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.url).toBe(
        "https://turistaqr-assets-574317420991.s3.us-east-1.amazonaws.com/recommendations/integration-test.jpg"
      );
    });

    it("should return 400 if no file was attached to the upload request", async () => {
      const res = await request(app).post("/api/v1/recommendations/upload");

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe("BAD_REQUEST");
    });

    it("should return 400 if uploaded file has disallowed MIME type", async () => {
      const res = await request(app)
        .post("/api/v1/recommendations/upload")
        .attach("file", Buffer.from("%PDF-1.4..."), {
          filename: "guide.pdf",
          contentType: "application/pdf",
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe("BAD_REQUEST");
    });
  });

  describe("POST /api/v1/recommendations", () => {
    const validDestinationId = "33333333-3333-3333-3333-333333333333";

    it("should submit a community recommendation linked to a destination", async () => {
      vi.spyOn(prisma.destination, "findUnique").mockResolvedValue({
        id: validDestinationId,
        slug: "lima",
      } as any);

      vi.spyOn(prisma.recommendation, "create").mockResolvedValue({
        id: "rec-uuid-1",
        destinationId: validDestinationId,
        authorName: "Mariana P.",
        placeName: "Puente de los Suspiros",
        message: "Cruzar el puente al atardecer y bajar a la playa por Bajada de Baños.",
        imageUrls: ["https://turistaqr-assets-574317420991.s3.amazonaws.com/recommendations/bridge.jpg"],
        status: "APPROVED",
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any);

      const res = await request(app)
        .post("/api/v1/recommendations")
        .send({
          destinationId: validDestinationId,
          authorName: "Mariana P.",
          placeName: "Puente de los Suspiros",
          message: "Cruzar el puente al atardecer y bajar a la playa por Bajada de Baños.",
          imageUrls: ["https://turistaqr-assets-574317420991.s3.amazonaws.com/recommendations/bridge.jpg"],
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toMatchObject({
        id: "rec-uuid-1",
        authorName: "Mariana P.",
        placeName: "Puente de los Suspiros",
        status: "APPROVED",
      });
    });

    it("should submit a general recommendation without destinationId", async () => {
      vi.spyOn(prisma.recommendation, "create").mockResolvedValue({
        id: "rec-uuid-2",
        destinationId: null,
        authorName: "Viajero Anónimo",
        placeName: "Tips de Cambio de Moneda",
        message: "Siempre cambiar moneda en casas de cambio autorizadas en Miraflores.",
        imageUrls: [],
        status: "APPROVED",
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any);

      const res = await request(app)
        .post("/api/v1/recommendations")
        .send({
          authorName: "Viajero Anónimo",
          placeName: "Tips de Cambio de Moneda",
          message: "Siempre cambiar moneda en casas de cambio autorizadas en Miraflores.",
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.destinationId).toBeNull();
    });

    it("should return 404 when referenced destinationId does not exist", async () => {
      vi.spyOn(prisma.destination, "findUnique").mockResolvedValue(null);

      const res = await request(app)
        .post("/api/v1/recommendations")
        .send({
          destinationId: "99999999-9999-9999-9999-999999999999",
          authorName: "Carlos G.",
          placeName: "Parque Kennedy",
          message: "Excelente ambiente con músicos y gatos amigables.",
        });

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe("NOT_FOUND");
    });
  });

  describe("GET /api/v1/recommendations", () => {
    it("should return paginated feed of approved recommendations with default pagination", async () => {
      vi.spyOn(prisma.recommendation, "count").mockResolvedValue(3);
      vi.spyOn(prisma.recommendation, "findMany").mockResolvedValue([
        {
          id: "rec-1",
          authorName: "Mariana P.",
          placeName: "Puente de los Suspiros",
          message: "Imperdible cruzar el puente al atardecer.",
          imageUrls: [],
          status: "APPROVED",
          createdAt: new Date(),
          updatedAt: new Date(),
          destination: { id: "dest-1", name: "Lima", slug: "lima" },
        },
      ] as any);

      const res = await request(app).get("/api/v1/recommendations");

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.pagination).toMatchObject({
        page: 1,
        limit: 10,
        total: 3,
        totalPages: 1,
      });
    });

    it("should filter recommendations by destination and search query", async () => {
      const destinationId = "33333333-3333-3333-3333-333333333333";
      const countSpy = vi.spyOn(prisma.recommendation, "count").mockResolvedValue(1);
      const findManySpy = vi.spyOn(prisma.recommendation, "findMany").mockResolvedValue([
        {
          id: "rec-2",
          authorName: "Carlos G.",
          placeName: "Mercado San Ramón",
          message: "Comida callejera gourmet y coctelería.",
          imageUrls: [],
          status: "APPROVED",
          createdAt: new Date(),
          updatedAt: new Date(),
          destination: { id: destinationId, name: "Lima", slug: "lima" },
        },
      ] as any);

      const res = await request(app)
        .get("/api/v1/recommendations")
        .query({
          destination: destinationId,
          search: "Mercado",
          page: 1,
          limit: 5,
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.pagination.limit).toBe(5);

      expect(countSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            destinationId,
            status: "APPROVED",
          }),
        })
      );
    });
  });
});
