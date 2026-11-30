import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import { app } from "../../../src/app.js";
import { prisma } from "../../../src/shared/database/prisma.js";

describe("Services Module", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("GET /api/v1/services (REQ-SERV-001)", () => {
    it("should return HTTP 200 with paginated tourist services list", async () => {
      vi.spyOn(prisma.hotel, "findMany").mockResolvedValue([
        {
          id: "hotel-1",
          slug: "belmond-miraflores-park",
          name: "Belmond Miraflores Park",
          district: "Miraflores",
          stars: 5,
          address: "Av. Malecón de la Reserva 1035",
          coverImageUrl: "https://turistaqr.s3.amazonaws.com/hotels/belmond.jpg",
        },
      ] as any);
      vi.spyOn(prisma.hotel, "count").mockResolvedValue(1);

      const response = await request(app).get("/api/v1/services");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0]).toMatchObject({
        id: "belmond-miraflores-park",
        slug: "belmond-miraflores-park",
        name: "Belmond Miraflores Park",
        district: "Miraflores",
        stars: 5,
        imageUrl: "https://turistaqr.s3.amazonaws.com/hotels/belmond.jpg",
        href: "/services/belmond-miraflores-park",
      });
      expect(response.body.pagination).toMatchObject({
        page: 1,
        limit: 20,
        total: 1,
        totalPages: 1,
      });
    });

    it("should filter services by district, stars, and search", async () => {
      const findManySpy = vi.spyOn(prisma.hotel, "findMany").mockResolvedValue([]);
      vi.spyOn(prisma.hotel, "count").mockResolvedValue(0);

      const response = await request(app).get("/api/v1/services?district=Miraflores&stars=5&search=park");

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

  describe("GET /api/v1/services/:slug (REQ-SERV-002)", () => {
    it("should return HTTP 200 with service detail including amenities, facilities, contact", async () => {
      vi.spyOn(prisma.hotel, "findUnique").mockResolvedValue({
        id: "uuid-hotel-1",
        slug: "belmond-miraflores-park",
        name: "Belmond Miraflores Park",
        district: "Miraflores",
        stars: 5,
        address: "Av. Malecón de la Reserva 1035",
        phone: "+51 1 610-4000",
        latitude: -12.1332,
        longitude: -77.0289,
        coverImageUrl: "https://turistaqr.s3.amazonaws.com/hotels/belmond.jpg",
        amenities: [{ name: "Piscina infinita" }, { name: "Spa" }],
        facilities: [
          {
            id: "fac-1",
            title: "Restaurante Tragaluz",
            description: "Cocina internacional con arte contemporáneo.",
          },
        ],
      } as any);

      const response = await request(app).get("/api/v1/services/belmond-miraflores-park");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toMatchObject({
        id: "belmond-miraflores-park",
        slug: "belmond-miraflores-park",
        name: "Belmond Miraflores Park",
        district: "Miraflores",
        stars: 5,
        amenities: ["Piscina infinita", "Spa"],
        facilities: expect.any(Array),
        contact: {
          address: "Av. Malecón de la Reserva 1035",
          phone: "+51 1 610-4000",
          mapsUrl: expect.stringContaining("https://www.google.com/maps"),
        },
      });
      expect(response.body.data.facilities).toHaveLength(1);
    });

    it("should return HTTP 404 when service slug does not exist", async () => {
      vi.spyOn(prisma.hotel, "findUnique").mockResolvedValue(null);

      const response = await request(app).get("/api/v1/services/missing-service");

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe("NOT_FOUND");
    });
  });
});
