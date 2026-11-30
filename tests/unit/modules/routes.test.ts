import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import { app } from "../../../src/app.js";
import { prisma } from "../../../src/shared/database/prisma.js";

describe("Routes Module", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("GET /api/v1/routes (REQ-ROUT-001)", () => {
    it("should return HTTP 200 with paginated circuits list", async () => {
      vi.spyOn(prisma.route, "findMany").mockResolvedValue([
        {
          id: "route-1",
          slug: "circuito-centro-historico",
          title: "Circuito Centro Histórico de Lima",
          difficulty: "Baja",
          distanceKm: 2.8,
          durationMinutes: 135,
          description: "Recorrido peatonal por el corazón colonial.",
          coverImageUrl: "https://turistaqr.s3.amazonaws.com/routes/centro.jpg",
        },
      ] as any);
      vi.spyOn(prisma.route, "count").mockResolvedValue(1);

      const response = await request(app).get("/api/v1/routes");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0]).toMatchObject({
        id: "circuito-centro-historico",
        slug: "circuito-centro-historico",
        title: "Circuito Centro Histórico de Lima",
        distance: "2.8 km",
        duration: "2 h 15 min",
        difficulty: "Baja",
        type: "Histórico y Cultural",
        shortDescription: "Recorrido peatonal por el corazón colonial.",
        imageUrl: "https://turistaqr.s3.amazonaws.com/routes/centro.jpg",
        href: "/routes/circuito-centro-historico",
      });
      expect(response.body.pagination).toMatchObject({
        page: 1,
        limit: 20,
        total: 1,
        totalPages: 1,
      });
    });

    it("should filter routes by difficulty", async () => {
      const findManySpy = vi.spyOn(prisma.route, "findMany").mockResolvedValue([]);
      vi.spyOn(prisma.route, "count").mockResolvedValue(0);

      const response = await request(app).get("/api/v1/routes?difficulty=Baja");

      expect(response.status).toBe(200);
      expect(findManySpy).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            AND: expect.arrayContaining([
              expect.objectContaining({
                difficulty: { equals: "Baja" },
              }),
            ]),
          }),
        })
      );
    });
  });

  describe("GET /api/v1/routes/:slug (REQ-ROUT-002)", () => {
    it("should return HTTP 200 with full itinerary and ordered stops", async () => {
      vi.spyOn(prisma.route, "findUnique").mockResolvedValue({
        id: "uuid-route-1",
        slug: "circuito-centro-historico",
        title: "Circuito Centro Histórico de Lima",
        difficulty: "Baja",
        distanceKm: 2.8,
        durationMinutes: 135,
        description: "Recorrido peatonal por el centro.",
        coverImageUrl: "https://turistaqr.s3.amazonaws.com/routes/centro.jpg",
        googleMapsNavUrl: "https://www.google.com/maps/dir/?api=1",
        stops: [
          {
            order: 1,
            title: "Plaza Mayor",
            description: "Punto de inicio.",
            latitude: -12.0453,
            longitude: -77.0311,
            stopDurationMinutes: 30,
          },
          {
            order: 2,
            title: "Convento de San Francisco",
            description: "Catacumbas y biblioteca.",
            latitude: -12.0465,
            longitude: -77.0278,
            stopDurationMinutes: 45,
          },
        ],
      } as any);

      const response = await request(app).get("/api/v1/routes/circuito-centro-historico");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toMatchObject({
        id: "circuito-centro-historico",
        slug: "circuito-centro-historico",
        title: "Circuito Centro Histórico de Lima",
        googleMapsNavUrl: "https://www.google.com/maps/dir/?api=1",
        mapPreviewUrl: "https://turistaqr.s3.amazonaws.com/routes/centro.jpg",
        stops: expect.any(Array),
      });
      expect(response.body.data.stops).toHaveLength(2);
      expect(response.body.data.stops[0].step).toBe(1);
      expect(response.body.data.stops[1].step).toBe(2);
    });

    it("should return HTTP 404 when route slug does not exist", async () => {
      vi.spyOn(prisma.route, "findUnique").mockResolvedValue(null);

      const response = await request(app).get("/api/v1/routes/missing-route");

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe("NOT_FOUND");
    });
  });
});
