import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import { app } from "../../../src/app.js";
import { prisma } from "../../../src/shared/database/prisma.js";
import * as s3UploadUtil from "../../../src/shared/utils/s3-upload.js";

describe("Recommendations Module - Threat Mitigation & Business Logic", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("POST /api/v1/recommendations/upload (Upload Security & S3 Storage)", () => {
    it("should reject upload when no file is attached with HTTP 400", async () => {
      const response = await request(app)
        .post("/api/v1/recommendations/upload");

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe("BAD_REQUEST");
    });

    it("should reject unsupported MIME types (e.g. text/plain) with HTTP 400", async () => {
      const response = await request(app)
        .post("/api/v1/recommendations/upload")
        .attach("file", Buffer.from("plain text content"), {
          filename: "malicious.txt",
          contentType: "text/plain",
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe("BAD_REQUEST");
    });

    it("should reject files exceeding 5MB with HTTP 400", async () => {
      // 5MB + 1KB buffer
      const largeBuffer = Buffer.alloc(5 * 1024 * 1024 + 1024);
      const response = await request(app)
        .post("/api/v1/recommendations/upload")
        .attach("file", largeBuffer, {
          filename: "heavy-image.png",
          contentType: "image/png",
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it("should return structured 500 when S3 upload fails", async () => {
      if ("uploadToS3" in s3UploadUtil) {
        vi.spyOn(s3UploadUtil, "uploadToS3").mockRejectedValue(new Error("S3 Service Unavailable"));
      }

      const response = await request(app)
        .post("/api/v1/recommendations/upload")
        .attach("file", Buffer.from("fake image data"), {
          filename: "sample.jpg",
          contentType: "image/jpeg",
        });

      expect(response.status).toBe(500);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe("INTERNAL_SERVER_ERROR");
    });

    it("should return HTTP 201 with public S3 URL on successful upload", async () => {
      if ("uploadToS3" in s3UploadUtil) {
        vi.spyOn(s3UploadUtil, "uploadToS3").mockResolvedValue(
          "https://turistaqr-assets-574317420991.s3.us-east-1.amazonaws.com/recommendations/mock-uuid.webp"
        );
      }

      const response = await request(app)
        .post("/api/v1/recommendations/upload")
        .attach("file", Buffer.from("valid image bytes"), {
          filename: "photo.webp",
          contentType: "image/webp",
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.url).toContain("https://turistaqr-assets-574317420991.s3");
      expect(response.body.data.url).toContain("recommendations/");
    });
  });

  describe("POST /api/v1/recommendations (Spam & Input Validation Mitigation)", () => {
    it("should reject payload with empty authorName with HTTP 400", async () => {
      const response = await request(app)
        .post("/api/v1/recommendations")
        .send({
          authorName: "",
          placeName: "Barranco Bridge",
          message: "Great place to visit at sunset with friends.",
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe("VALIDATION_ERROR");
    });

    it("should reject payload with empty placeName with HTTP 400", async () => {
      const response = await request(app)
        .post("/api/v1/recommendations")
        .send({
          authorName: "Carlos G.",
          placeName: "",
          message: "Great place to visit at sunset with friends.",
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe("VALIDATION_ERROR");
    });

    it("should reject message shorter than 10 characters with HTTP 400", async () => {
      const response = await request(app)
        .post("/api/v1/recommendations")
        .send({
          authorName: "Carlos G.",
          placeName: "Parque del Amor",
          message: "Too short",
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe("VALIDATION_ERROR");
    });

    it("should reject message longer than 1000 characters with HTTP 400", async () => {
      const response = await request(app)
        .post("/api/v1/recommendations")
        .send({
          authorName: "Carlos G.",
          placeName: "Parque del Amor",
          message: "a".repeat(1001),
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe("VALIDATION_ERROR");
    });

    it("should reject invalid image URLs in imageUrls array with HTTP 400", async () => {
      const response = await request(app)
        .post("/api/v1/recommendations")
        .send({
          authorName: "Carlos G.",
          placeName: "Parque del Amor",
          message: "Hermoso lugar frente al mar pacífico.",
          imageUrls: ["not-a-valid-url"],
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe("VALIDATION_ERROR");
    });

    it("should reject invalid destinationId format (non-UUID) with HTTP 400", async () => {
      const response = await request(app)
        .post("/api/v1/recommendations")
        .send({
          authorName: "Carlos G.",
          placeName: "Parque del Amor",
          message: "Hermoso lugar frente al mar pacífico.",
          destinationId: "not-a-valid-uuid",
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe("VALIDATION_ERROR");
    });
  });

  describe("POST /api/v1/recommendations (Referential Integrity Mitigation)", () => {
    it("should return HTTP 404 when destinationId does not exist in the database", async () => {
      vi.spyOn(prisma.destination, "findUnique").mockResolvedValue(null);

      const response = await request(app)
        .post("/api/v1/recommendations")
        .send({
          authorName: "Lucia R.",
          placeName: "Plaza Mayor",
          message: "Caminar por el centro histórico es viajar al pasado colonial.",
          destinationId: "11111111-1111-1111-1111-111111111111",
        });

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe("NOT_FOUND");
    });

    it("should create recommendation with APPROVED status and return HTTP 201 when valid", async () => {
      vi.spyOn(prisma.destination, "findUnique").mockResolvedValue({
        id: "11111111-1111-1111-1111-111111111111",
        slug: "lima",
      } as any);

      vi.spyOn(prisma.recommendation, "create").mockResolvedValue({
        id: "22222222-2222-2222-2222-222222222222",
        destinationId: "11111111-1111-1111-1111-111111111111",
        authorName: "Lucia R.",
        placeName: "Plaza Mayor",
        message: "Caminar por el centro histórico es viajar al pasado colonial.",
        imageUrls: ["https://turistaqr-assets-574317420991.s3.amazonaws.com/recommendations/catacombs.jpg"],
        status: "APPROVED",
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any);

      const response = await request(app)
        .post("/api/v1/recommendations")
        .send({
          authorName: "Lucia R.",
          placeName: "Plaza Mayor",
          message: "Caminar por el centro histórico es viajar al pasado colonial.",
          destinationId: "11111111-1111-1111-1111-111111111111",
          imageUrls: ["https://turistaqr-assets-574317420991.s3.amazonaws.com/recommendations/catacombs.jpg"],
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe("22222222-2222-2222-2222-222222222222");
      expect(response.body.data.status).toBe("APPROVED");
    });
  });

  describe("GET /api/v1/recommendations (DoS Query Flooding & Pagination Feed)", () => {
    it("should reject page < 1 with HTTP 400", async () => {
      const response = await request(app)
        .get("/api/v1/recommendations")
        .query({ page: 0 });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe("VALIDATION_ERROR");
    });

    it("should reject limit > 50 with HTTP 400", async () => {
      const response = await request(app)
        .get("/api/v1/recommendations")
        .query({ limit: 51 });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe("VALIDATION_ERROR");
    });

    it("should reject limit < 1 with HTTP 400", async () => {
      const response = await request(app)
        .get("/api/v1/recommendations")
        .query({ limit: 0 });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe("VALIDATION_ERROR");
    });

    it("should return HTTP 200 with paginated recommendations and metadata", async () => {
      vi.spyOn(prisma.recommendation, "count").mockResolvedValue(1);
      vi.spyOn(prisma.recommendation, "findMany").mockResolvedValue([
        {
          id: "rec-1",
          destinationId: null,
          authorName: "Mariana P.",
          placeName: "Puente de los Suspiros",
          message: "Imperdible cruzar el puente al atardecer.",
          imageUrls: ["https://turistaqr-assets-574317420991.s3.amazonaws.com/recommendations/bridge.jpg"],
          status: "APPROVED",
          createdAt: new Date(),
          updatedAt: new Date(),
        } as any,
      ]);

      const response = await request(app)
        .get("/api/v1/recommendations")
        .query({ page: 1, limit: 10 });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.pagination).toMatchObject({
        page: 1,
        limit: 10,
        total: 1,
        totalPages: 1,
      });
    });
  });

  describe("POST /api/v1/recommendations/:id/like (Interaction Persistence)", () => {
    it("should return HTTP 404 when recommendation does not exist", async () => {
      vi.spyOn(prisma.recommendation, "findUnique").mockResolvedValue(null);

      const response = await request(app)
        .post("/api/v1/recommendations/a0000000-0000-0000-0000-000000000001/like")
        .send({ userIdentifier: "user-123" });

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });

    it("should toggle like to active when interaction does not exist yet", async () => {
      vi.spyOn(prisma.recommendation, "findUnique")
        .mockResolvedValueOnce({
          id: "a0000000-0000-0000-0000-000000000001",
          likesCount: 0,
        } as any)
        .mockResolvedValueOnce({
          id: "a0000000-0000-0000-0000-000000000001",
          likesCount: 1,
        } as any);

      vi.spyOn(prisma.recommendationInteraction, "findUnique").mockResolvedValue(null);
      vi.spyOn(prisma, "$transaction").mockResolvedValue([{}, {}] as any);

      const response = await request(app)
        .post("/api/v1/recommendations/a0000000-0000-0000-0000-000000000001/like")
        .send({ userIdentifier: "user-123" });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.liked).toBe(true);
      expect(response.body.data.likesCount).toBe(1);
    });

    it("should toggle like to inactive when interaction already exists", async () => {
      vi.spyOn(prisma.recommendation, "findUnique")
        .mockResolvedValueOnce({
          id: "a0000000-0000-0000-0000-000000000001",
          likesCount: 1,
        } as any)
        .mockResolvedValueOnce({
          id: "a0000000-0000-0000-0000-000000000001",
          likesCount: 0,
        } as any);

      vi.spyOn(prisma.recommendationInteraction, "findUnique").mockResolvedValue({
        id: "inter-1",
        recommendationId: "a0000000-0000-0000-0000-000000000001",
        userIdentifier: "user-123",
        interactionType: "LIKE",
      } as any);
      vi.spyOn(prisma, "$transaction").mockResolvedValue([{}, {}] as any);

      const response = await request(app)
        .post("/api/v1/recommendations/a0000000-0000-0000-0000-000000000001/like")
        .send({ userIdentifier: "user-123" });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.liked).toBe(false);
      expect(response.body.data.likesCount).toBe(0);
    });
  });
});
