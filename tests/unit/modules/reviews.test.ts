import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import { app } from "../../../src/app.js";
import { prisma } from "../../../src/shared/database/prisma.js";

describe("Reviews Module - Threat Mitigation & Business Logic", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("POST /api/v1/reviews (Review Spam & Input Validation Mitigation)", () => {
    it("should reject rating greater than 5 with HTTP 400", async () => {
      const response = await request(app)
        .post("/api/v1/reviews")
        .send({
          targetType: "spot",
          targetSlug: "huaca-pucllana",
          rating: 6,
          comment: "Excelente lugar",
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe("VALIDATION_ERROR");
    });

    it("should reject rating less than 1 with HTTP 400", async () => {
      const response = await request(app)
        .post("/api/v1/reviews")
        .send({
          targetType: "spot",
          targetSlug: "huaca-pucllana",
          rating: 0,
          comment: "Malo",
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe("VALIDATION_ERROR");
    });

    it("should reject non-integer ratings with HTTP 400", async () => {
      const response = await request(app)
        .post("/api/v1/reviews")
        .send({
          targetType: "spot",
          targetSlug: "huaca-pucllana",
          rating: 4.5,
          comment: "Bueno casi excelente",
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe("VALIDATION_ERROR");
    });

    it("should reject comment exceeding 500 characters with HTTP 400", async () => {
      const longComment = "a".repeat(501);
      const response = await request(app)
        .post("/api/v1/reviews")
        .send({
          targetType: "spot",
          targetSlug: "huaca-pucllana",
          rating: 5,
          comment: longComment,
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe("VALIDATION_ERROR");
    });

    it("should reject missing targetType or targetSlug with HTTP 400", async () => {
      const response = await request(app)
        .post("/api/v1/reviews")
        .send({
          rating: 5,
          comment: "Sin target",
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe("VALIDATION_ERROR");
    });

    it("should return HTTP 404 when target entity does not exist", async () => {
      vi.spyOn(prisma.spot, "findUnique").mockResolvedValue(null);

      const response = await request(app)
        .post("/api/v1/reviews")
        .send({
          targetType: "spot",
          targetSlug: "non-existent-spot",
          rating: 5,
          comment: "Gran lugar pero no existe",
        });

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe("NOT_FOUND");
    });

    it("should accept valid review and return HTTP 201 with created review", async () => {
      vi.spyOn(prisma.spot, "findUnique").mockResolvedValue({ id: "uuid-spot", slug: "huaca-pucllana" } as any);
      const mockCreated = {
        id: "uuid-review-1",
        targetType: "spot",
        targetSlug: "huaca-pucllana",
        rating: 5,
        authorName: "Anónimo",
        comment: "Excelente experiencia arqueológica",
        isApproved: true,
        createdAt: new Date().toISOString(),
      };
      vi.spyOn(prisma.review, "create").mockResolvedValue(mockCreated as any);

      const response = await request(app)
        .post("/api/v1/reviews")
        .send({
          targetType: "spot",
          targetSlug: "huaca-pucllana",
          rating: 5,
          comment: "Excelente experiencia arqueológica",
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toMatchObject({
        id: "uuid-review-1",
        rating: 5,
        comment: "Excelente experiencia arqueológica",
      });
    });
  });

  describe("GET /api/v1/reviews (Retrieval & Aggregation)", () => {
    it("should return HTTP 400 if targetType or targetSlug query param is missing", async () => {
      const response = await request(app).get("/api/v1/reviews");
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it("should return aggregated metrics and reviews list for existing entity", async () => {
      vi.spyOn(prisma.review, "aggregate").mockResolvedValue({
        _avg: { rating: 4.5 },
        _count: { id: 2 },
      } as any);
      vi.spyOn(prisma.review, "findMany").mockResolvedValue([
        {
          id: "rev-1",
          targetType: "spot",
          targetSlug: "huaca-pucllana",
          rating: 5,
          authorName: "Carlos",
          comment: "Increíble",
          createdAt: new Date(),
        },
        {
          id: "rev-2",
          targetType: "spot",
          targetSlug: "huaca-pucllana",
          rating: 4,
          authorName: "Maria",
          comment: "Muy bonito",
          createdAt: new Date(),
        },
      ] as any);

      const response = await request(app)
        .get("/api/v1/reviews?targetType=spot&targetSlug=huaca-pucllana");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.ratingAverage).toBe(4.5);
      expect(response.body.data.totalReviews).toBe(2);
      expect(response.body.data.reviews).toHaveLength(2);
    });

    it("should return ratingAverage 0 and totalReviews 0 when entity has no reviews", async () => {
      vi.spyOn(prisma.review, "aggregate").mockResolvedValue({
        _avg: { rating: null },
        _count: { id: 0 },
      } as any);
      vi.spyOn(prisma.review, "findMany").mockResolvedValue([]);

      const response = await request(app)
        .get("/api/v1/reviews?targetType=spot&targetSlug=spot-without-reviews");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.ratingAverage).toBe(0);
      expect(response.body.data.totalReviews).toBe(0);
      expect(response.body.data.reviews).toEqual([]);
    });
  });
});
