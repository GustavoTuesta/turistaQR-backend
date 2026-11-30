import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import { app } from "../../../src/app.js";
import { prisma } from "../../../src/shared/database/prisma.js";

describe("Spots Module", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("GET /api/v1/spots (REQ-SPOT-001)", () => {
    it("should return HTTP 200 with paginated spots list", async () => {
      vi.spyOn(prisma.spot, "findMany").mockResolvedValue([
        {
          id: "spot-1",
          slug: "plaza-de-armas",
          name: "Plaza de Armas de Lima",
          category: "historical",
          district: "Cercado de Lima",
          summary: "Centro histórico de la fundación de Lima.",
          coverImageUrl: "https://turistaqr.s3.amazonaws.com/spots/plaza.jpg",
        },
      ] as any);
      vi.spyOn(prisma.spot, "count").mockResolvedValue(1);

      const response = await request(app).get("/api/v1/spots");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0]).toEqual({
        id: "plaza-de-armas",
        slug: "plaza-de-armas",
        name: "Plaza de Armas de Lima",
        shortDescription: "Centro histórico de la fundación de Lima.",
        imageUrl: "https://turistaqr.s3.amazonaws.com/spots/plaza.jpg",
        imageAlt: "Plaza de Armas de Lima",
        href: "/spots/plaza-de-armas",
      });
      expect(response.body.pagination).toMatchObject({
        page: 1,
        limit: 20,
        total: 1,
        totalPages: 1,
      });
    });

    it("should filter spots by category, district, and search keyword", async () => {
      const findManySpy = vi.spyOn(prisma.spot, "findMany").mockResolvedValue([]);
      vi.spyOn(prisma.spot, "count").mockResolvedValue(0);

      const response = await request(app)
        .get("/api/v1/spots?category=historical&district=cercado&search=plaza");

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

  describe("GET /api/v1/spots/:slug (REQ-SPOT-002)", () => {
    it("should return HTTP 200 with complete spot profile and relations", async () => {
      vi.spyOn(prisma.spot, "findUnique").mockResolvedValue({
        id: "uuid-spot-1",
        slug: "huaca-pucllana",
        name: "Huaca Pucllana",
        district: "Miraflores",
        category: "Arqueológico",
        summary: "Complejo ceremonial.",
        description: "Gran centro administrativo y ceremonial de la cultura Lima.",
        schedule: "Miércoles a Lunes 09:00 - 17:00",
        coverImageUrl: "https://turistaqr.s3.amazonaws.com/spots/pucllana.jpg",
        elements: [
          {
            id: "elem-1",
            title: "Gran Pirámide",
            description: "Estructura principal escalonada de adobes.",
            imageUrl: "https://turistaqr.s3.amazonaws.com/spots/piramide.jpg",
          },
        ],
        nearbyRestaurants: [
          {
            restaurant: {
              id: "rest-1",
              name: "Restaurante Huaca Pucllana",
              district: "Miraflores",
              address: "Calle General Borgoño cuadra 8",
            },
          },
        ],
        nearbyHotels: [
          {
            hotel: {
              id: "hotel-1",
              slug: "belmond-miraflores",
              name: "Belmond Miraflores Park",
              district: "Miraflores",
              stars: 5,
              coverImageUrl: "https://turistaqr.s3.amazonaws.com/hotels/belmond.jpg",
            },
          },
        ],
      } as any);

      const response = await request(app).get("/api/v1/spots/huaca-pucllana");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toMatchObject({
        id: "huaca-pucllana",
        slug: "huaca-pucllana",
        name: "Huaca Pucllana",
        subtitle: "Miraflores",
        category: "Arqueológico",
        history: "Gran centro administrativo y ceremonial de la cultura Lima.",
        representativeElements: expect.any(Array),
        touristServices: expect.any(Array),
        restaurants: expect.any(Array),
      });
      expect(response.body.data.representativeElements).toHaveLength(1);
      expect(response.body.data.restaurants).toHaveLength(1);
      expect(response.body.data.touristServices).toHaveLength(1);
    });

    it("should return HTTP 404 when spot slug does not exist", async () => {
      vi.spyOn(prisma.spot, "findUnique").mockResolvedValue(null);

      const response = await request(app).get("/api/v1/spots/missing-spot");

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe("NOT_FOUND");
    });
  });
});
