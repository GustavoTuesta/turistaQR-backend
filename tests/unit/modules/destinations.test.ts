import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import { app } from "../../../src/app.js";
import { prisma } from "../../../src/shared/database/prisma.js";

describe("Destinations & Dashboard Module", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("GET /api/v1/destinations/:id/welcome (REQ-DEST-001)", () => {
    it("should return HTTP 200 with CityDestination format for an existing destination", async () => {
      vi.spyOn(prisma.destination, "findFirst").mockResolvedValue({
        id: "d9e8c7b6-a5b4-4c3d-2e1f-0a9b8c7d6e5f",
        slug: "lima",
        name: "Lima",
        tagline: "Ciudad de los Reyes y capital gastronómica",
        heroImageUrl: "https://turistaqr.s3.amazonaws.com/destinations/lima.jpg",
      } as any);

      const response = await request(app).get("/api/v1/destinations/lima/welcome");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual({
        id: "lima",
        name: "Lima",
        tagline: "Ciudad de los Reyes y capital gastronómica",
        imageUrl: "https://turistaqr.s3.amazonaws.com/destinations/lima.jpg",
        imageAlt: "Panorámica de la ciudad de Lima",
      });
    });

    it("should return HTTP 404 when destination does not exist", async () => {
      vi.spyOn(prisma.destination, "findFirst").mockResolvedValue(null);

      const response = await request(app).get("/api/v1/destinations/unknown-city/welcome");

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe("NOT_FOUND");
    });
  });

  describe("GET /api/v1/dashboard (REQ-DASH-001)", () => {
    it("should return HTTP 200 with dashboard data including highlights and 5 navigation cards", async () => {
      vi.spyOn(prisma.destination, "findFirst").mockResolvedValue({
        id: "d9e8c7b6-a5b4-4c3d-2e1f-0a9b8c7d6e5f",
        slug: "lima",
        name: "Lima",
        tagline: "Descubre los atractivos de la ciudad",
        heroImageUrl: "https://turistaqr.s3.amazonaws.com/destinations/lima.jpg",
        spots: [
          {
            slug: "huaca-pucllana",
            name: "Huaca Pucllana",
            coverImageUrl: "https://turistaqr.s3.amazonaws.com/spots/pucllana.jpg",
          },
        ],
        gastronomyDishes: [
          {
            slug: "ceviche-clasico",
            name: "Ceviche Clásico",
            coverImageUrl: "https://turistaqr.s3.amazonaws.com/dishes/ceviche.jpg",
          },
        ],
        routes: [
          {
            slug: "circuito-centro-historico",
            title: "Circuito Centro Histórico",
            coverImageUrl: "https://turistaqr.s3.amazonaws.com/routes/centro.jpg",
          },
        ],
        hotels: [
          {
            slug: "belmond-miraflores",
            name: "Belmond Miraflores Park",
            coverImageUrl: "https://turistaqr.s3.amazonaws.com/hotels/belmond.jpg",
          },
        ],
      } as any);

      const response = await request(app).get("/api/v1/dashboard?destination=lima");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.cityName).toBe("Lima");
      expect(response.body.data.subtitle).toBe("Descubre los atractivos de la ciudad");
      expect(response.body.data.highlights).toHaveLength(1);
      expect(response.body.data.navigationCards).toHaveLength(5);
      expect(response.body.data.navigationCards.map((c: any) => c.id)).toEqual([
        "nav-spots",
        "nav-gastronomia",
        "nav-routes",
        "nav-services",
        "nav-recomendaciones",
      ]);
    });

    it("should return HTTP 200 with fallback highlights when destination has no published items", async () => {
      vi.spyOn(prisma.destination, "findFirst").mockResolvedValue({
        id: "d9e8c7b6-a5b4-4c3d-2e1f-0a9b8c7d6e5f",
        slug: "lima",
        name: "Lima",
        tagline: "Descubre Lima",
        heroImageUrl: "/images/cities/lima.jpg",
        spots: [],
        gastronomyDishes: [],
        routes: [],
        hotels: [],
      } as any);

      const response = await request(app).get("/api/v1/dashboard");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.highlights.length).toBeGreaterThanOrEqual(1);
      expect(response.body.data.navigationCards).toHaveLength(5);
    });
  });
});
