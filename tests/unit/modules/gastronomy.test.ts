import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import { app } from "../../../src/app.js";
import { prisma } from "../../../src/shared/database/prisma.js";

describe("Gastronomy Module", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("GET /api/v1/gastronomy (REQ-GAST-001)", () => {
    it("should return HTTP 200 with paginated gastronomy dishes", async () => {
      vi.spyOn(prisma.gastronomyDish, "findMany").mockResolvedValue([
        {
          id: "dish-1",
          slug: "ceviche-clasico",
          name: "Ceviche Clásico",
          category: "Marino",
          origin: "Costa peruana",
          shortDescription: "Pescado fresco marinado en limón.",
          coverImageUrl: "https://turistaqr.s3.amazonaws.com/dishes/ceviche.jpg",
        },
      ] as any);
      vi.spyOn(prisma.gastronomyDish, "count").mockResolvedValue(1);

      const response = await request(app).get("/api/v1/gastronomy");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0]).toEqual({
        id: "ceviche-clasico",
        slug: "ceviche-clasico",
        name: "Ceviche Clásico",
        shortDescription: "Pescado fresco marinado en limón.",
        imageUrl: "https://turistaqr.s3.amazonaws.com/dishes/ceviche.jpg",
        imageAlt: "Ceviche Clásico",
        href: "/gastronomia/ceviche-clasico",
      });
      expect(response.body.pagination).toMatchObject({
        page: 1,
        limit: 20,
        total: 1,
        totalPages: 1,
      });
    });

    it("should filter gastronomy dishes by category and search", async () => {
      const findManySpy = vi.spyOn(prisma.gastronomyDish, "findMany").mockResolvedValue([]);
      vi.spyOn(prisma.gastronomyDish, "count").mockResolvedValue(0);

      const response = await request(app).get("/api/v1/gastronomy?category=Marino&search=pescado");

      expect(response.status).toBe(200);
      expect(findManySpy).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            AND: expect.any(Array),
          }),
        })
      );
    });
  });

  describe("GET /api/v1/gastronomy/:slug (REQ-GAST-002)", () => {
    it("should return HTTP 200 with dish detail including ingredients and restaurants", async () => {
      vi.spyOn(prisma.gastronomyDish, "findUnique").mockResolvedValue({
        id: "uuid-dish-1",
        slug: "ceviche-clasico",
        name: "Ceviche Clásico",
        origin: "Costa peruana",
        category: "Marino",
        fullDescription: "Plato bandera del Perú a base de pescado del día.",
        coverImageUrl: "https://turistaqr.s3.amazonaws.com/dishes/ceviche.jpg",
        ingredients: [
          {
            id: "ing-1",
            name: "Pescado blanco fresco",
            isOptional: false,
          },
        ],
        recommendedRestaurants: [
          {
            notes: "Ceviche tradicional con pesca artesanal",
            restaurant: {
              id: "rest-1",
              name: "La Mar Cebichería",
              district: "Miraflores",
              address: "Av. La Mar 770",
            },
          },
        ],
      } as any);

      const response = await request(app).get("/api/v1/gastronomy/ceviche-clasico");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toMatchObject({
        id: "ceviche-clasico",
        slug: "ceviche-clasico",
        name: "Ceviche Clásico",
        subtitle: "Costa peruana",
        category: "Marino",
        history: "Plato bandera del Perú a base de pescado del día.",
        ingredients: expect.any(Array),
        restaurants: expect.any(Array),
      });
      expect(response.body.data.ingredients).toHaveLength(1);
      expect(response.body.data.restaurants).toHaveLength(1);
    });

    it("should return HTTP 404 when dish slug is not found", async () => {
      vi.spyOn(prisma.gastronomyDish, "findUnique").mockResolvedValue(null);

      const response = await request(app).get("/api/v1/gastronomy/missing-dish");

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe("NOT_FOUND");
    });
  });
});
