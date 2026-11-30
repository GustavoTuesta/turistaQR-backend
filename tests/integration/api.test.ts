import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import { app } from "../../src/app.js";
import { prisma } from "../../src/shared/database/prisma.js";

describe("API Integration Test Suite (Task 5.1)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("Health Check", () => {
    it("GET /health should return 200 with ok status", async () => {
      vi.spyOn(prisma, "$queryRaw").mockResolvedValue([{ 1: 1 }] as any);

      const res = await request(app).get("/health");

      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({
        status: "ok",
        uptime: expect.any(Number),
        timestamp: expect.any(String),
      });
    });
  });

  describe("Destinations & Dashboard Endpoints", () => {
    it("GET /api/v1/destinations/:id/welcome should return 200 with destination data", async () => {
      vi.spyOn(prisma.destination, "findFirst").mockResolvedValue({
        id: "dest-uuid",
        slug: "lima",
        name: "Lima",
        country: "Peru",
        tagline: "Ciudad de los Reyes",
        summary: "Capital cosmopolita del Perú.",
        heroImageUrl: "https://turistaqr.s3.amazonaws.com/destinations/lima.jpg",
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any);

      const res = await request(app).get("/api/v1/destinations/lima/welcome");

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toMatchObject({
        id: "lima",
        name: "Lima",
        tagline: "Ciudad de los Reyes",
      });
    });

    it("GET /api/v1/dashboard should return 200 with navigation cards and highlights", async () => {
      vi.spyOn(prisma.destination, "findFirst").mockResolvedValue({
        id: "dest-uuid",
        slug: "lima",
        name: "Lima",
        country: "Peru",
        tagline: "Ciudad de los Reyes",
        summary: "Capital cosmopolita del Perú.",
        heroImageUrl: "https://turistaqr.s3.amazonaws.com/destinations/lima.jpg",
      } as any);

      vi.spyOn(prisma.spot, "findMany").mockResolvedValue([
        {
          id: "spot-1",
          slug: "plaza-mayor",
          name: "Plaza Mayor",
          summary: "Centro de Lima",
          coverImageUrl: "https://turistaqr.s3.amazonaws.com/spots/plaza.jpg",
        },
      ] as any);

      vi.spyOn(prisma.route, "findMany").mockResolvedValue([]);
      vi.spyOn(prisma.gastronomyDish, "findMany").mockResolvedValue([]);
      vi.spyOn(prisma.hotel, "findMany").mockResolvedValue([]);

      const res = await request(app).get("/api/v1/dashboard");

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.navigationCards).toHaveLength(5);
      expect(res.body.data.highlights).toBeDefined();
    });
  });

  describe("Spots Endpoints", () => {
    it("GET /api/v1/spots should return 200 with paginated spots", async () => {
      vi.spyOn(prisma.spot, "findMany").mockResolvedValue([
        {
          id: "spot-uuid",
          slug: "huaca-pucllana",
          name: "Huaca Pucllana",
          category: "Arqueología",
          district: "Miraflores",
          summary: "Pirámide ceremonial de adobes.",
          coverImageUrl: "https://turistaqr.s3.amazonaws.com/spots/huaca.jpg",
        },
      ] as any);
      vi.spyOn(prisma.spot, "count").mockResolvedValue(1);

      const res = await request(app).get("/api/v1/spots?page=1&limit=10");

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data[0].slug).toBe("huaca-pucllana");
      expect(res.body.pagination).toMatchObject({
        page: 1,
        limit: 10,
        total: 1,
      });
    });

    it("GET /api/v1/spots/:slug should return 200 with spot details and relations", async () => {
      vi.spyOn(prisma.spot, "findUnique").mockResolvedValue({
        id: "spot-uuid",
        slug: "huaca-pucllana",
        name: "Huaca Pucllana",
        category: "Arqueología",
        district: "Miraflores",
        summary: "Pirámide ceremonial.",
        description: "Construida por la cultura Lima.",
        latitude: -12.1111 as any,
        longitude: -77.0336 as any,
        coverImageUrl: "https://turistaqr.s3.amazonaws.com/spots/huaca.jpg",
        galleryImages: [],
        schedule: "Miércoles a Lunes",
        admissionFee: "S/ 15.00",
        isAccessible: true,
        elements: [],
        nearbyRestaurants: [],
        nearbyHotels: [],
      } as any);

      const res = await request(app).get("/api/v1/spots/huaca-pucllana");

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe("Huaca Pucllana");
      expect(res.body.data.category).toBe("Arqueología");
      expect(res.body.data.history).toBeDefined();
    });
  });

  describe("Gastronomy Endpoints", () => {
    it("GET /api/v1/gastronomy should return 200 with dishes list", async () => {
      vi.spyOn(prisma.gastronomyDish, "findMany").mockResolvedValue([
        {
          id: "dish-uuid",
          slug: "ceviche-clasico-limeno",
          name: "Ceviche Clásico Limeño",
          category: "Marino",
          origin: "Costa peruana",
          shortDescription: "Pescado marinado en limón.",
          coverImageUrl: "https://turistaqr.s3.amazonaws.com/gastronomia/ceviche.jpg",
        },
      ] as any);
      vi.spyOn(prisma.gastronomyDish, "count").mockResolvedValue(1);

      const res = await request(app).get("/api/v1/gastronomy");

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data[0].slug).toBe("ceviche-clasico-limeno");
    });

    it("GET /api/v1/gastronomy/:slug should return 200 with dish detail", async () => {
      vi.spyOn(prisma.gastronomyDish, "findUnique").mockResolvedValue({
        id: "dish-uuid",
        slug: "ceviche-clasico-limeno",
        name: "Ceviche Clásico Limeño",
        category: "Marino",
        origin: "Costa peruana",
        shortDescription: "Pescado marinado en limón.",
        fullDescription: "Plato bandera del Perú.",
        coverImageUrl: "https://turistaqr.s3.amazonaws.com/gastronomia/ceviche.jpg",
        ingredients: [{ id: "ing-1", name: "Pescado blanco", isOptional: false }],
        recommendedRestaurants: [],
      } as any);

      const res = await request(app).get("/api/v1/gastronomy/ceviche-clasico-limeno");

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.ingredients).toHaveLength(1);
    });
  });

  describe("Routes Endpoints", () => {
    it("GET /api/v1/routes should return 200 with circuits list", async () => {
      vi.spyOn(prisma.route, "findMany").mockResolvedValue([
        {
          id: "route-uuid",
          slug: "circuito-centro-historico",
          title: "Ruta Patrimonial Centro Histórico",
          difficulty: "Baja",
          distanceKm: 3.5 as any,
          durationMinutes: 180,
          description: "Paseo virreinal.",
          coverImageUrl: "https://turistaqr.s3.amazonaws.com/rutas/centro.jpg",
          googleMapsNavUrl: "https://maps.google.com/?q=Plaza+Mayor",
          stops: [],
        },
      ] as any);
      vi.spyOn(prisma.route, "count").mockResolvedValue(1);

      const res = await request(app).get("/api/v1/routes");

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data[0].slug).toBe("circuito-centro-historico");
    });

    it("GET /api/v1/routes/:slug should return 200 with stops and nav URL", async () => {
      vi.spyOn(prisma.route, "findUnique").mockResolvedValue({
        id: "route-uuid",
        slug: "circuito-centro-historico",
        title: "Ruta Patrimonial Centro Histórico",
        difficulty: "Baja",
        distanceKm: 3.5 as any,
        durationMinutes: 180,
        description: "Paseo virreinal.",
        coverImageUrl: "https://turistaqr.s3.amazonaws.com/rutas/centro.jpg",
        googleMapsNavUrl: "https://maps.google.com/?q=Plaza+Mayor",
        stops: [
          {
            id: "stop-1",
            order: 1,
            title: "Plaza Mayor",
            description: "Inicio del recorrido",
            latitude: -12.046 as any,
            longitude: -77.0305 as any,
            stopDurationMinutes: 60,
            spot: null,
          },
          {
            id: "stop-2",
            order: 2,
            title: "Convento San Francisco",
            description: "Catacumbas históricas",
            latitude: -12.0453 as any,
            longitude: -77.0278 as any,
            stopDurationMinutes: 75,
            spot: null,
          },
        ],
      } as any);

      const res = await request(app).get("/api/v1/routes/circuito-centro-historico");

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.stops).toHaveLength(2);
    });
  });

  describe("Services / Hotels Endpoints", () => {
    it("GET /api/v1/services should return 200 with hotels list", async () => {
      vi.spyOn(prisma.hotel, "findMany").mockResolvedValue([
        {
          id: "hotel-uuid",
          slug: "belmond-miraflores-park",
          name: "Belmond Miraflores Park",
          district: "Miraflores",
          stars: 5,
          address: "Malecón de la Reserva 1035",
          coverImageUrl: "https://turistaqr.s3.amazonaws.com/hoteles/belmond.jpg",
          pricePerNightEstimate: 450 as any,
          amenities: [{ name: "Piscina infinita" }],
        },
      ] as any);
      vi.spyOn(prisma.hotel, "count").mockResolvedValue(1);

      const res = await request(app).get("/api/v1/services");

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data[0].slug).toBe("belmond-miraflores-park");
    });

    it("GET /api/v1/services/:slug should return 200 with hotel details", async () => {
      vi.spyOn(prisma.hotel, "findUnique").mockResolvedValue({
        id: "hotel-uuid",
        slug: "belmond-miraflores-park",
        name: "Belmond Miraflores Park",
        district: "Miraflores",
        stars: 5,
        address: "Malecón de la Reserva 1035",
        phone: "+51 1 610 4000",
        websiteUrl: "https://belmond.com",
        latitude: -12.1332 as any,
        longitude: -77.0289 as any,
        coverImageUrl: "https://turistaqr.s3.amazonaws.com/hoteles/belmond.jpg",
        pricePerNightEstimate: 450 as any,
        amenities: [{ id: "a-1", name: "Piscina" }],
        facilities: [{ id: "f-1", title: "Restaurante Tragaluz", description: "Alta cocina" }],
        nearbySpots: [],
      } as any);

      const res = await request(app).get("/api/v1/services/belmond-miraflores-park");

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe("Belmond Miraflores Park");
    });
  });

  describe("QR Code Resolution Endpoints", () => {
    it("GET /api/v1/qr/:code should return 200, record scan and return redirection payload", async () => {
      vi.spyOn(prisma.qrCode, "findUnique").mockResolvedValue({
        id: "qr-uuid",
        code: "LIMA-SPOT-01",
        targetType: "spot",
        targetSlug: "plaza-mayor-centro-historico",
        redirectUri: "/spots/plaza-mayor-centro-historico",
        plaqueLocation: "Pedestal de la Pileta",
        scanCount: 15,
        isActive: true,
      } as any);

      vi.spyOn(prisma.qrCode, "update").mockResolvedValue({
        id: "qr-uuid",
        code: "LIMA-SPOT-01",
        targetType: "spot",
        targetSlug: "plaza-mayor-centro-historico",
        redirectUri: "/spots/plaza-mayor-centro-historico",
        plaqueLocation: "Pedestal de la Pileta",
        scanCount: 16,
        isActive: true,
      } as any);
      vi.spyOn(prisma.qrScan, "create").mockResolvedValue({} as any);

      const res = await request(app).get("/api/v1/qr/LIMA-SPOT-01");

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.targetSlug).toBe("plaza-mayor-centro-historico");
      expect(res.body.data.redirectUri).toBe("/spots/plaza-mayor-centro-historico");
    });
  });

  describe("Reviews Endpoints", () => {
    it("POST /api/v1/reviews should validate and create review returning 201", async () => {
      vi.spyOn(prisma.spot, "findUnique").mockResolvedValue({ id: "spot-uuid" } as any);
      vi.spyOn(prisma.review, "create").mockResolvedValue({
        id: "review-uuid",
        targetType: "spot",
        targetSlug: "plaza-mayor-centro-historico",
        rating: 5,
        authorName: "Carlos Turista",
        comment: "Hermoso lugar patrimonial lleno de historia y cultura.",
        isApproved: true,
        createdAt: new Date(),
      } as any);

      const res = await request(app)
        .post("/api/v1/reviews")
        .send({
          targetType: "spot",
          targetSlug: "plaza-mayor-centro-historico",
          rating: 5,
          authorName: "Carlos Turista",
          comment: "Hermoso lugar patrimonial lleno de historia y cultura.",
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.rating).toBe(5);
    });
  });

  describe("Error Envelope Integrity", () => {
    it("should return HTTP 404 for unknown endpoints", async () => {
      const res = await request(app).get("/api/v1/non-existent-route");

      expect(res.status).toBe(404);
      expect(res.body).toEqual({
        success: false,
        error: {
          code: "NOT_FOUND",
          message: expect.stringContaining("Cannot GET"),
        },
      });
    });
  });
});
