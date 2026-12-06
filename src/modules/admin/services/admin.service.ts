import { Prisma } from "@prisma/client";
import { prisma } from "../../../shared/database/prisma.js";
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from "../../../shared/errors/app-error.js";
import { toSlug } from "../../../shared/utils/slugify.js";

const DEFAULT_SECTIONS = [
  {
    sectionKey: "spots",
    title: "Atractivos turísticos",
    href: "/spots",
    variant: "photo",
    imageUrl: "/images/miraflores-Lima_-Peru.webp",
    imageAlt: "Atractivos turísticos de la ciudad",
    sortOrder: 1,
  },
  {
    sectionKey: "gastronomy",
    title: "Gastronomía",
    href: "/gastronomia",
    variant: "photo",
    imageUrl: "/images/dashboard/gastronomia.webp",
    imageAlt: "Gastronomía tradicional y restaurantes",
    sortOrder: 2,
  },
  {
    sectionKey: "routes",
    title: "Mapas y rutas",
    href: "/routes",
    variant: "photo",
    imageUrl:
      "/images/City-navigation-perspective-map-with-two-point-directional-pin.webp",
    imageAlt: "Mapas turísticos y circuitos recomendados",
    sortOrder: 3,
  },
  {
    sectionKey: "services",
    title: "Servicios turísticos",
    href: "/services",
    variant: "photo",
    imageUrl:
      "/images/HILTON-LIMA-MIRAFLORES-Updated-2026-Hotel-Reviews-_Peru_.webp",
    imageAlt: "Servicios de asistencia, transporte y turismo",
    sortOrder: 4,
  },
  {
    sectionKey: "recommendations",
    title: "Recomendaciones",
    href: "/recomendaciones",
    variant: "banner",
    imageUrl: null,
    imageAlt: null,
    sortOrder: 5,
  },
] as const;

function isPrismaKnownError(
  error: unknown,
  code: string
): error is Prisma.PrismaClientKnownRequestError {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === code
  );
}

export class AdminService {
  private async resolveDestinationId(destinationId?: string): Promise<string> {
    if (destinationId) {
      const dest = await prisma.destination.findUnique({
        where: { id: destinationId },
        select: { id: true },
      });
      if (!dest) {
        throw new NotFoundError("Destination not found");
      }
      return dest.id;
    }

    const defaultDest = await prisma.destination.findFirst({
      orderBy: { createdAt: "asc" },
      select: { id: true },
    });

    if (!defaultDest) {
      throw new BadRequestError(
        "No destination exists yet. Seed or create a destination first."
      );
    }

    return defaultDest.id;
  }

  private buildSlug(nameOrTitle: string, providedSlug?: string): string {
    const candidate = toSlug(providedSlug || nameOrTitle);
    if (!candidate) {
      throw new BadRequestError("Unable to generate valid URL slug");
    }
    return candidate;
  }

  // --- Overview ---

  async getOverview() {
    const [
      spotsCount,
      dishesCount,
      restaurantsCount,
      routesCount,
      hotelsCount,
      recommendationsCount,
      pendingRecommendationsCount,
      reviewsCount,
      qrCodesCount,
      qrAgg,
    ] = await Promise.all([
      prisma.spot.count(),
      prisma.gastronomyDish.count(),
      prisma.restaurant.count(),
      prisma.route.count(),
      prisma.hotel.count(),
      prisma.recommendation.count(),
      prisma.recommendation.count({ where: { status: "PENDING" } }),
      prisma.review.count(),
      prisma.qrCode.count(),
      prisma.qrCode.aggregate({ _sum: { scanCount: true } }),
    ]);

    return {
      spotsCount,
      dishesCount,
      restaurantsCount,
      routesCount,
      hotelsCount,
      recommendationsCount,
      pendingRecommendationsCount,
      reviewsCount,
      qrCodesCount,
      totalQrScans: qrAgg._sum.scanCount ?? 0,
    };
  }

  // --- Destinations & Dashboard Sections ---

  async listDestinations() {
    return prisma.destination.findMany({
      orderBy: { createdAt: "asc" },
    });
  }

  async updateDestination(
    id: string,
    data: {
      name?: string;
      country?: string;
      tagline?: string;
      summary?: string;
      heroImageUrl?: string;
    }
  ) {
    try {
      return await prisma.destination.update({
        where: { id },
        data,
      });
    } catch (error) {
      if (isPrismaKnownError(error, "P2025")) {
        throw new NotFoundError("Destination not found");
      }
      throw error;
    }
  }

  async listSections(destinationId?: string) {
    const resolvedDestId = await this.resolveDestinationId(destinationId);
    const existing = await prisma.dashboardSection.findMany({
      where: { destinationId: resolvedDestId },
      orderBy: { sortOrder: "asc" },
    });

    const byKey = new Map(existing.map((s) => [s.sectionKey, s]));
    return DEFAULT_SECTIONS.map((def) => {
      const saved = byKey.get(def.sectionKey);
      return saved
        ? saved
        : {
            id: def.sectionKey,
            destinationId: resolvedDestId,
            sectionKey: def.sectionKey,
            title: def.title,
            href: def.href,
            variant: def.variant,
            imageUrl: def.imageUrl,
            imageAlt: def.imageAlt,
            sortOrder: def.sortOrder,
          };
    });
  }

  async upsertSection(
    sectionKey: string,
    data: {
      title: string;
      imageUrl?: string | null;
      imageAlt?: string | null;
      sortOrder?: number;
    },
    destinationId?: string
  ) {
    const resolvedDestId = await this.resolveDestinationId(destinationId);
    const def = DEFAULT_SECTIONS.find((s) => s.sectionKey === sectionKey);
    if (!def) {
      throw new NotFoundError(`Section '${sectionKey}' not found`);
    }

    return prisma.dashboardSection.upsert({
      where: {
        destinationId_sectionKey: {
          destinationId: resolvedDestId,
          sectionKey,
        },
      },
      update: {
        title: data.title,
        imageUrl: data.imageUrl !== undefined ? data.imageUrl : undefined,
        imageAlt: data.imageAlt !== undefined ? data.imageAlt : undefined,
        sortOrder: data.sortOrder !== undefined ? data.sortOrder : undefined,
      },
      create: {
        destinationId: resolvedDestId,
        sectionKey: def.sectionKey,
        title: data.title,
        href: def.href,
        variant: def.variant,
        imageUrl: data.imageUrl ?? def.imageUrl,
        imageAlt: data.imageAlt ?? def.imageAlt,
        sortOrder: data.sortOrder ?? def.sortOrder,
      },
    });
  }

  // --- Spots ---

  async listSpots() {
    const spots = await prisma.spot.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        elements: { orderBy: { order: "asc" } },
      },
    });

    return spots.map((spot) => ({
      ...spot,
      latitude: Number(spot.latitude),
      longitude: Number(spot.longitude),
    }));
  }

  async createSpot(data: any) {
    const destinationId = await this.resolveDestinationId(data.destinationId);
    const slug = this.buildSlug(data.name, data.slug);

    try {
      const created = await prisma.spot.create({
        data: {
          destinationId,
          slug,
          name: data.name,
          category: data.category,
          district: data.district,
          summary: data.summary,
          description: data.description,
          latitude: data.latitude ?? -12.046374,
          longitude: data.longitude ?? -77.042793,
          coverImageUrl: data.coverImageUrl,
          galleryImages: data.galleryImages ?? [],
          schedule: data.schedule ?? null,
          admissionFee: data.admissionFee ?? null,
          isAccessible: data.isAccessible ?? true,
          isFeatured: data.isFeatured ?? false,
          elements: data.elements?.length
            ? {
                create: data.elements.map((el: any, idx: number) => ({
                  title: el.title,
                  description: el.description,
                  imageUrl: el.imageUrl ?? null,
                  order: el.order ?? idx + 1,
                })),
              }
            : undefined,
        },
        include: { elements: { orderBy: { order: "asc" } } },
      });

      return {
        ...created,
        latitude: Number(created.latitude),
        longitude: Number(created.longitude),
      };
    } catch (error) {
      if (isPrismaKnownError(error, "P2002")) {
        throw new ConflictError(`A spot with slug '${slug}' already exists`);
      }
      throw error;
    }
  }

  async updateSpot(id: string, data: any) {
    const existing = await prisma.spot.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundError("Spot not found");
    }

    const slug = data.slug ? this.buildSlug(data.slug) : undefined;

    try {
      const updated = await prisma.$transaction(async (tx) => {
        if (data.elements !== undefined) {
          await tx.spotElement.deleteMany({ where: { spotId: id } });
          if (data.elements.length > 0) {
            await tx.spotElement.createMany({
              data: data.elements.map((el: any, idx: number) => ({
                spotId: id,
                title: el.title,
                description: el.description,
                imageUrl: el.imageUrl ?? null,
                order: el.order ?? idx + 1,
              })),
            });
          }
        }

        return tx.spot.update({
          where: { id },
          data: {
            slug,
            name: data.name,
            category: data.category,
            district: data.district,
            summary: data.summary,
            description: data.description,
            latitude: data.latitude,
            longitude: data.longitude,
            coverImageUrl: data.coverImageUrl,
            galleryImages: data.galleryImages,
            schedule: data.schedule,
            admissionFee: data.admissionFee,
            isAccessible: data.isAccessible,
            isFeatured: data.isFeatured,
          },
          include: { elements: { orderBy: { order: "asc" } } },
        });
      });

      return {
        ...updated,
        latitude: Number(updated.latitude),
        longitude: Number(updated.longitude),
      };
    } catch (error) {
      if (isPrismaKnownError(error, "P2002")) {
        throw new ConflictError(`A spot with slug '${slug}' already exists`);
      }
      throw error;
    }
  }

  async deleteSpot(id: string) {
    try {
      await prisma.spot.delete({ where: { id } });
    } catch (error) {
      if (isPrismaKnownError(error, "P2025")) {
        throw new NotFoundError("Spot not found");
      }
      throw error;
    }
  }

  // --- Restaurants ---

  async listRestaurants() {
    const restaurants = await prisma.restaurant.findMany({
      orderBy: { name: "asc" },
    });

    return restaurants.map((r) => ({
      ...r,
      latitude: r.latitude !== null ? Number(r.latitude) : null,
      longitude: r.longitude !== null ? Number(r.longitude) : null,
      rating: r.rating !== null ? Number(r.rating) : null,
    }));
  }

  async createRestaurant(data: any) {
    const created = await prisma.restaurant.create({
      data: {
        name: data.name,
        address: data.address,
        district: data.district,
        latitude: data.latitude ?? null,
        longitude: data.longitude ?? null,
        priceRange: data.priceRange ?? null,
        rating: data.rating ?? null,
        imageUrl: data.imageUrl ?? null,
      },
    });

    return {
      ...created,
      latitude: created.latitude !== null ? Number(created.latitude) : null,
      longitude: created.longitude !== null ? Number(created.longitude) : null,
      rating: created.rating !== null ? Number(created.rating) : null,
    };
  }

  async updateRestaurant(id: string, data: any) {
    try {
      const updated = await prisma.restaurant.update({
        where: { id },
        data,
      });
      return {
        ...updated,
        latitude: updated.latitude !== null ? Number(updated.latitude) : null,
        longitude: updated.longitude !== null ? Number(updated.longitude) : null,
        rating: updated.rating !== null ? Number(updated.rating) : null,
      };
    } catch (error) {
      if (isPrismaKnownError(error, "P2025")) {
        throw new NotFoundError("Restaurant not found");
      }
      throw error;
    }
  }

  async deleteRestaurant(id: string) {
    try {
      await prisma.restaurant.delete({ where: { id } });
    } catch (error) {
      if (isPrismaKnownError(error, "P2025")) {
        throw new NotFoundError("Restaurant not found");
      }
      throw error;
    }
  }

  // --- Gastronomy Dishes ---

  async listDishes() {
    return prisma.gastronomyDish.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        ingredients: { orderBy: { createdAt: "asc" } },
        recommendedRestaurants: {
          include: { restaurant: true },
        },
      },
    });
  }

  async createDish(data: any) {
    const destinationId = await this.resolveDestinationId(data.destinationId);
    const slug = this.buildSlug(data.name, data.slug);

    try {
      return await prisma.gastronomyDish.create({
        data: {
          destinationId,
          slug,
          name: data.name,
          category: data.category,
          origin: data.origin,
          shortDescription: data.shortDescription,
          fullDescription: data.fullDescription,
          coverImageUrl: data.coverImageUrl,
          isFeatured: data.isFeatured ?? false,
          ingredients: data.ingredients?.length
            ? {
                create: data.ingredients.map((ing: any) => ({
                  name: ing.name,
                  isOptional: ing.isOptional ?? false,
                  imageUrl: ing.imageUrl ?? null,
                })),
              }
            : undefined,
          recommendedRestaurants: data.recommendedRestaurants?.length
            ? {
                create: data.recommendedRestaurants.map((rec: any) => ({
                  restaurantId: rec.restaurantId,
                  notes: rec.notes ?? null,
                })),
              }
            : undefined,
        },
        include: {
          ingredients: true,
          recommendedRestaurants: { include: { restaurant: true } },
        },
      });
    } catch (error) {
      if (isPrismaKnownError(error, "P2002")) {
        throw new ConflictError(`A dish with slug '${slug}' already exists`);
      }
      throw error;
    }
  }

  async updateDish(id: string, data: any) {
    const existing = await prisma.gastronomyDish.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundError("Dish not found");
    }

    const slug = data.slug ? this.buildSlug(data.slug) : undefined;

    try {
      return await prisma.$transaction(async (tx) => {
        if (data.ingredients !== undefined) {
          await tx.dishIngredient.deleteMany({ where: { dishId: id } });
          if (data.ingredients.length > 0) {
            await tx.dishIngredient.createMany({
              data: data.ingredients.map((ing: any) => ({
                dishId: id,
                name: ing.name,
                isOptional: ing.isOptional ?? false,
                imageUrl: ing.imageUrl ?? null,
              })),
            });
          }
        }

        if (data.recommendedRestaurants !== undefined) {
          await tx.dishRestaurant.deleteMany({ where: { dishId: id } });
          if (data.recommendedRestaurants.length > 0) {
            await tx.dishRestaurant.createMany({
              data: data.recommendedRestaurants.map((rec: any) => ({
                dishId: id,
                restaurantId: rec.restaurantId,
                notes: rec.notes ?? null,
              })),
            });
          }
        }

        return tx.gastronomyDish.update({
          where: { id },
          data: {
            slug,
            name: data.name,
            category: data.category,
            origin: data.origin,
            shortDescription: data.shortDescription,
            fullDescription: data.fullDescription,
            coverImageUrl: data.coverImageUrl,
            isFeatured: data.isFeatured,
          },
          include: {
            ingredients: true,
            recommendedRestaurants: { include: { restaurant: true } },
          },
        });
      });
    } catch (error) {
      if (isPrismaKnownError(error, "P2002")) {
        throw new ConflictError(`A dish with slug '${slug}' already exists`);
      }
      throw error;
    }
  }

  async deleteDish(id: string) {
    try {
      await prisma.gastronomyDish.delete({ where: { id } });
    } catch (error) {
      if (isPrismaKnownError(error, "P2025")) {
        throw new NotFoundError("Dish not found");
      }
      throw error;
    }
  }

  // --- Routes ---

  async listRoutes() {
    const routes = await prisma.route.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        stops: { orderBy: { order: "asc" } },
      },
    });

    return routes.map((route) => ({
      ...route,
      distanceKm: Number(route.distanceKm),
      stops: route.stops.map((s) => ({
        ...s,
        latitude: Number(s.latitude),
        longitude: Number(s.longitude),
      })),
    }));
  }

  async createRoute(data: any) {
    const destinationId = await this.resolveDestinationId(data.destinationId);
    const slug = this.buildSlug(data.title, data.slug);

    try {
      const created = await prisma.route.create({
        data: {
          destinationId,
          slug,
          title: data.title,
          difficulty: data.difficulty,
          distanceKm: data.distanceKm,
          durationMinutes: data.durationMinutes,
          description: data.description,
          coverImageUrl: data.coverImageUrl,
          googleMapsNavUrl: data.googleMapsNavUrl ?? null,
          isFeatured: data.isFeatured ?? false,
          stops: data.stops?.length
            ? {
                create: data.stops.map((stop: any, idx: number) => ({
                  spotId: stop.spotId ?? null,
                  order: stop.order ?? idx + 1,
                  title: stop.title,
                  description: stop.description ?? null,
                  imageUrl: stop.imageUrl ?? null,
                  latitude: stop.latitude,
                  longitude: stop.longitude,
                  stopDurationMinutes: stop.stopDurationMinutes ?? null,
                })),
              }
            : undefined,
        },
        include: { stops: { orderBy: { order: "asc" } } },
      });

      return {
        ...created,
        distanceKm: Number(created.distanceKm),
        stops: created.stops.map((s) => ({
          ...s,
          latitude: Number(s.latitude),
          longitude: Number(s.longitude),
        })),
      };
    } catch (error) {
      if (isPrismaKnownError(error, "P2002")) {
        throw new ConflictError(`A route with slug '${slug}' already exists`);
      }
      throw error;
    }
  }

  async updateRoute(id: string, data: any) {
    const existing = await prisma.route.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundError("Route not found");
    }

    const slug = data.slug ? this.buildSlug(data.slug) : undefined;

    try {
      const updated = await prisma.$transaction(async (tx) => {
        if (data.stops !== undefined) {
          await tx.routeStop.deleteMany({ where: { routeId: id } });
          if (data.stops.length > 0) {
            await tx.routeStop.createMany({
              data: data.stops.map((stop: any, idx: number) => ({
                routeId: id,
                spotId: stop.spotId ?? null,
                order: stop.order ?? idx + 1,
                title: stop.title,
                description: stop.description ?? null,
                imageUrl: stop.imageUrl ?? null,
                latitude: stop.latitude,
                longitude: stop.longitude,
                stopDurationMinutes: stop.stopDurationMinutes ?? null,
              })),
            });
          }
        }

        return tx.route.update({
          where: { id },
          data: {
            slug,
            title: data.title,
            difficulty: data.difficulty,
            distanceKm: data.distanceKm,
            durationMinutes: data.durationMinutes,
            description: data.description,
            coverImageUrl: data.coverImageUrl,
            googleMapsNavUrl: data.googleMapsNavUrl,
            isFeatured: data.isFeatured,
          },
          include: { stops: { orderBy: { order: "asc" } } },
        });
      });

      return {
        ...updated,
        distanceKm: Number(updated.distanceKm),
        stops: updated.stops.map((s) => ({
          ...s,
          latitude: Number(s.latitude),
          longitude: Number(s.longitude),
        })),
      };
    } catch (error) {
      if (isPrismaKnownError(error, "P2002")) {
        throw new ConflictError(`A route with slug '${slug}' already exists`);
      }
      throw error;
    }
  }

  async deleteRoute(id: string) {
    try {
      await prisma.route.delete({ where: { id } });
    } catch (error) {
      if (isPrismaKnownError(error, "P2025")) {
        throw new NotFoundError("Route not found");
      }
      throw error;
    }
  }

  // --- Hotels / Services ---

  async listHotels() {
    const hotels = await prisma.hotel.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        amenities: true,
        facilities: true,
      },
    });

    return hotels.map((h) => ({
      ...h,
      latitude: Number(h.latitude),
      longitude: Number(h.longitude),
      pricePerNightEstimate:
        h.pricePerNightEstimate !== null
          ? Number(h.pricePerNightEstimate)
          : null,
    }));
  }

  async createHotel(data: any) {
    const destinationId = await this.resolveDestinationId(data.destinationId);
    const slug = this.buildSlug(data.name, data.slug);

    try {
      const created = await prisma.hotel.create({
        data: {
          destinationId,
          slug,
          name: data.name,
          district: data.district,
          stars: data.stars,
          address: data.address,
          phone: data.phone ?? null,
          websiteUrl: data.websiteUrl ?? null,
          latitude: data.latitude ?? -12.1211,
          longitude: data.longitude ?? -77.0294,
          coverImageUrl: data.coverImageUrl,
          pricePerNightEstimate: data.pricePerNightEstimate ?? null,
          amenities: data.amenities?.length
            ? {
                create: data.amenities.map((a: any) => ({
                  name: a.name,
                  icon: a.icon ?? null,
                })),
              }
            : undefined,
          facilities: data.facilities?.length
            ? {
                create: data.facilities.map((f: any) => ({
                  title: f.title,
                  description: f.description ?? null,
                  imageUrl: f.imageUrl ?? null,
                })),
              }
            : undefined,
        },
        include: { amenities: true, facilities: true },
      });

      return {
        ...created,
        latitude: Number(created.latitude),
        longitude: Number(created.longitude),
        pricePerNightEstimate:
          created.pricePerNightEstimate !== null
            ? Number(created.pricePerNightEstimate)
            : null,
      };
    } catch (error) {
      if (isPrismaKnownError(error, "P2002")) {
        throw new ConflictError(`A hotel with slug '${slug}' already exists`);
      }
      throw error;
    }
  }

  async updateHotel(id: string, data: any) {
    const existing = await prisma.hotel.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundError("Hotel not found");
    }

    const slug = data.slug ? this.buildSlug(data.slug) : undefined;

    try {
      const updated = await prisma.$transaction(async (tx) => {
        if (data.amenities !== undefined) {
          await tx.hotelAmenity.deleteMany({ where: { hotelId: id } });
          if (data.amenities.length > 0) {
            await tx.hotelAmenity.createMany({
              data: data.amenities.map((a: any) => ({
                hotelId: id,
                name: a.name,
                icon: a.icon ?? null,
              })),
            });
          }
        }

        if (data.facilities !== undefined) {
          await tx.hotelFacility.deleteMany({ where: { hotelId: id } });
          if (data.facilities.length > 0) {
            await tx.hotelFacility.createMany({
              data: data.facilities.map((f: any) => ({
                hotelId: id,
                title: f.title,
                description: f.description ?? null,
                imageUrl: f.imageUrl ?? null,
              })),
            });
          }
        }

        return tx.hotel.update({
          where: { id },
          data: {
            slug,
            name: data.name,
            district: data.district,
            stars: data.stars,
            address: data.address,
            phone: data.phone,
            websiteUrl: data.websiteUrl,
            latitude: data.latitude,
            longitude: data.longitude,
            coverImageUrl: data.coverImageUrl,
            pricePerNightEstimate: data.pricePerNightEstimate,
          },
          include: { amenities: true, facilities: true },
        });
      });

      return {
        ...updated,
        latitude: Number(updated.latitude),
        longitude: Number(updated.longitude),
        pricePerNightEstimate:
          updated.pricePerNightEstimate !== null
            ? Number(updated.pricePerNightEstimate)
            : null,
      };
    } catch (error) {
      if (isPrismaKnownError(error, "P2002")) {
        throw new ConflictError(`A hotel with slug '${slug}' already exists`);
      }
      throw error;
    }
  }

  async deleteHotel(id: string) {
    try {
      await prisma.hotel.delete({ where: { id } });
    } catch (error) {
      if (isPrismaKnownError(error, "P2025")) {
        throw new NotFoundError("Hotel not found");
      }
      throw error;
    }
  }

  // --- Recommendations, Reviews, QR Codes ---

  async listRecommendations() {
    return prisma.recommendation.findMany({
      orderBy: { createdAt: "desc" },
    });
  }

  async updateRecommendation(id: string, status: string) {
    try {
      return await prisma.recommendation.update({
        where: { id },
        data: { status },
      });
    } catch (error) {
      if (isPrismaKnownError(error, "P2025")) {
        throw new NotFoundError("Recommendation not found");
      }
      throw error;
    }
  }

  async deleteRecommendation(id: string) {
    try {
      await prisma.recommendation.delete({ where: { id } });
    } catch (error) {
      if (isPrismaKnownError(error, "P2025")) {
        throw new NotFoundError("Recommendation not found");
      }
      throw error;
    }
  }

  async listReviews() {
    return prisma.review.findMany({
      orderBy: { createdAt: "desc" },
    });
  }

  async updateReview(id: string, isApproved: boolean) {
    try {
      return await prisma.review.update({
        where: { id },
        data: { isApproved },
      });
    } catch (error) {
      if (isPrismaKnownError(error, "P2025")) {
        throw new NotFoundError("Review not found");
      }
      throw error;
    }
  }

  async deleteReview(id: string) {
    try {
      await prisma.review.delete({ where: { id } });
    } catch (error) {
      if (isPrismaKnownError(error, "P2025")) {
        throw new NotFoundError("Review not found");
      }
      throw error;
    }
  }

  async listQrCodes() {
    return prisma.qrCode.findMany({
      orderBy: { createdAt: "desc" },
    });
  }

  async createQrCode(data: any) {
    try {
      return await prisma.qrCode.create({
        data: {
          code: data.code.trim().toUpperCase(),
          targetType: data.targetType,
          targetSlug: data.targetSlug,
          redirectUri: data.redirectUri,
          plaqueLocation: data.plaqueLocation ?? null,
          isActive: data.isActive ?? true,
        },
      });
    } catch (error) {
      if (isPrismaKnownError(error, "P2002")) {
        throw new ConflictError(`QR code '${data.code}' already exists`);
      }
      throw error;
    }
  }

  async updateQrCode(id: string, data: any) {
    try {
      return await prisma.qrCode.update({
        where: { id },
        data: {
          ...data,
          code: data.code ? data.code.trim().toUpperCase() : undefined,
        },
      });
    } catch (error) {
      if (isPrismaKnownError(error, "P2025")) {
        throw new NotFoundError("QR code not found");
      }
      if (isPrismaKnownError(error, "P2002")) {
        throw new ConflictError(`QR code '${data.code}' already exists`);
      }
      throw error;
    }
  }

  async deleteQrCode(id: string) {
    try {
      await prisma.qrCode.delete({ where: { id } });
    } catch (error) {
      if (isPrismaKnownError(error, "P2025")) {
        throw new NotFoundError("QR code not found");
      }
      throw error;
    }
  }
}

export const adminService = new AdminService();
