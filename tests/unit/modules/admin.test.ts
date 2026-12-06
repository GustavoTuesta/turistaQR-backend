import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import { app } from "../../../src/app.js";
import { prisma } from "../../../src/shared/database/prisma.js";
import { hashPassword } from "../../../src/shared/utils/password.js";
import { signAdminJwt } from "../../../src/shared/utils/jwt.js";
import { resetLoginRateLimiter } from "../../../src/shared/middleware/auth.js";
import * as s3UploadUtil from "../../../src/shared/utils/s3-upload.js";

describe("Admin & Auth Modules", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    resetLoginRateLimiter();
  });

  const adminToken = signAdminJwt({
    sub: "11111111-1111-4111-8111-111111111111",
    email: "admin@turistaqr.pe",
    name: "Admin Test",
    role: "ADMIN",
  });

  const viewerToken = signAdminJwt({
    sub: "22222222-2222-4222-8222-222222222222",
    email: "viewer@turistaqr.pe",
    name: "Viewer Test",
    role: "VIEWER",
  });

  describe("Authentication (/api/v1/auth)", () => {
    it("POST /api/v1/auth/login should authenticate valid admin credentials and return JWT", async () => {
      vi.spyOn(prisma.adminUser, "findUnique").mockResolvedValue({
        id: "11111111-1111-4111-8111-111111111111",
        email: "admin@turistaqr.pe",
        name: "Admin Test",
        passwordHash: hashPassword("Secret123!"),
        role: "ADMIN",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const res = await request(app).post("/api/v1/auth/login").send({
        email: "admin@turistaqr.pe",
        password: "Secret123!",
      });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.accessToken).toBeTypeOf("string");
      expect(res.body.data.user.email).toBe("admin@turistaqr.pe");
      expect(res.headers["set-cookie"]?.[0]).toContain("turistaqr_admin_token=");
    });

    it("POST /api/v1/auth/login should return 401 on wrong password", async () => {
      vi.spyOn(prisma.adminUser, "findUnique").mockResolvedValue({
        id: "11111111-1111-4111-8111-111111111111",
        email: "admin@turistaqr.pe",
        name: "Admin Test",
        passwordHash: hashPassword("Secret123!"),
        role: "ADMIN",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const res = await request(app).post("/api/v1/auth/login").send({
        email: "admin@turistaqr.pe",
        password: "WrongPassword",
      });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it("GET /api/v1/auth/me should reject unauthenticated requests with 401", async () => {
      const res = await request(app).get("/api/v1/auth/me");
      expect(res.status).toBe(401);
    });

    it("GET /api/v1/auth/me should return admin profile with valid Bearer token", async () => {
      vi.spyOn(prisma.adminUser, "findUnique").mockResolvedValue({
        id: "11111111-1111-4111-8111-111111111111",
        email: "admin@turistaqr.pe",
        name: "Admin Test",
        role: "ADMIN",
        isActive: true,
      } as any);

      const res = await request(app)
        .get("/api/v1/auth/me")
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.email).toBe("admin@turistaqr.pe");
    });
  });

  describe("Admin Authorization Guards", () => {
    it("should reject unauthenticated access to /api/v1/admin/overview with 401", async () => {
      const res = await request(app).get("/api/v1/admin/overview");
      expect(res.status).toBe(401);
    });

    it("should reject non-ADMIN role with 403 Forbidden", async () => {
      const res = await request(app)
        .get("/api/v1/admin/overview")
        .set("Authorization", `Bearer ${viewerToken}`);
      expect(res.status).toBe(403);
    });
  });

  describe("Admin Media & CRUD Endpoints", () => {
    it("POST /api/v1/admin/media/upload should upload image and return URL", async () => {
      vi.spyOn(s3UploadUtil, "uploadMediaAsset").mockResolvedValue(
        "/api/v1/media/spots/test-uuid.webp"
      );

      const res = await request(app)
        .post("/api/v1/admin/media/upload?prefix=spots")
        .set("Authorization", `Bearer ${adminToken}`)
        .attach("file", Buffer.from("image-bytes"), {
          filename: "spot.webp",
          contentType: "image/webp",
        });

      expect(res.status).toBe(201);
      expect(res.body.data.url).toBe("/api/v1/media/spots/test-uuid.webp");
    });

    it("PUT /api/v1/admin/sections/:sectionKey should update dashboard card title and image", async () => {
      vi.spyOn(prisma.destination, "findFirst").mockResolvedValue({
        id: "33333333-3333-4333-8333-333333333333",
      } as any);
      vi.spyOn(prisma.dashboardSection, "upsert").mockResolvedValue({
        id: "44444444-4444-4444-8444-444444444444",
        destinationId: "33333333-3333-4333-8333-333333333333",
        sectionKey: "spots",
        title: "Lugares Imperdibles",
        href: "/spots",
        variant: "photo",
        imageUrl: "/api/v1/media/sections/new.webp",
        imageAlt: "Lugares",
        sortOrder: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const res = await request(app)
        .put("/api/v1/admin/sections/spots")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          title: "Lugares Imperdibles",
          imageUrl: "/api/v1/media/sections/new.webp",
          imageAlt: "Lugares",
        });

      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe("Lugares Imperdibles");
      expect(res.body.data.imageUrl).toBe("/api/v1/media/sections/new.webp");
    });

    it("POST /api/v1/admin/spots should create a spot with auto-generated slug", async () => {
      vi.spyOn(prisma.destination, "findFirst").mockResolvedValue({
        id: "33333333-3333-4333-8333-333333333333",
      } as any);
      vi.spyOn(prisma.spot, "create").mockResolvedValue({
        id: "55555555-5555-4555-8555-555555555555",
        destinationId: "33333333-3333-4333-8333-333333333333",
        slug: "parque-de-la-reserva",
        name: "Parque de la Reserva",
        category: "Parques",
        district: "Cercado de Lima",
        summary: "Circuito mágico del agua",
        description: "Famoso complejo de fuentes cibernéticas en Lima.",
        latitude: -12.0706 as any,
        longitude: -77.0339 as any,
        coverImageUrl: "/api/v1/media/spots/parque.webp",
        galleryImages: [],
        schedule: "15:00 - 22:00",
        admissionFee: "S/ 5.00",
        isAccessible: true,
        isFeatured: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        elements: [],
      } as any);

      const res = await request(app)
        .post("/api/v1/admin/spots")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          name: "Parque de la Reserva",
          category: "Parques",
          district: "Cercado de Lima",
          summary: "Circuito mágico del agua",
          description: "Famoso complejo de fuentes cibernéticas en Lima.",
          coverImageUrl: "/api/v1/media/spots/parque.webp",
          isFeatured: true,
        });

      expect(res.status).toBe(201);
      expect(res.body.data.slug).toBe("parque-de-la-reserva");
    });

    it("POST /api/v1/admin/gastronomy should create a dish and return 201", async () => {
      vi.spyOn(prisma.destination, "findFirst").mockResolvedValue({
        id: "33333333-3333-4333-8333-333333333333",
      } as any);
      vi.spyOn(prisma.gastronomyDish, "create").mockResolvedValue({
        id: "66666666-6666-4666-8666-666666666666",
        destinationId: "33333333-3333-4333-8333-333333333333",
        slug: "lomo-saltado",
        name: "Lomo Saltado",
        category: "Plato de Fondo",
        origin: "Lima Criolla",
        shortDescription: "Salteado clásico peruano.",
        fullDescription: "Plato emblemático de la fusión chino-peruana.",
        coverImageUrl: "/api/v1/media/gastronomy/lomo.webp",
        isFeatured: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        ingredients: [],
        recommendedRestaurants: [],
      } as any);

      const res = await request(app)
        .post("/api/v1/admin/gastronomy")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          name: "Lomo Saltado",
          category: "Plato de Fondo",
          origin: "Lima Criolla",
          shortDescription: "Salteado clásico peruano.",
          fullDescription: "Plato emblemático de la fusión chino-peruana.",
          coverImageUrl: "/api/v1/media/gastronomy/lomo.webp",
          isFeatured: true,
        });

      expect(res.status).toBe(201);
      expect(res.body.data.slug).toBe("lomo-saltado");
    });

    it("DELETE /api/v1/admin/spots/:id should reject invalid UUID with 400", async () => {
      const res = await request(app)
        .delete("/api/v1/admin/spots/not-a-uuid")
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe("VALIDATION_ERROR");
    });
  });
});
