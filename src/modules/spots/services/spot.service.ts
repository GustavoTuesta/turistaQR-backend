import { prisma } from "../../../shared/database/prisma.js";
import { NotFoundError } from "../../../shared/errors/app-error.js";
import { SpotQuery } from "../schemas/spot.schema.js";
import { isUuid } from "../../../shared/utils/uuid.js";

export class SpotService {
  async getSpots(query: SpotQuery) {
    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const andConditions: any[] = [];

    if (query.category) {
      andConditions.push({
        category: { equals: query.category, mode: "insensitive" },
      });
    }

    if (query.district) {
      andConditions.push({
        district: { equals: query.district, mode: "insensitive" },
      });
    }

    if (query.cityId) {
      if (isUuid(query.cityId)) {
        andConditions.push({ destinationId: query.cityId });
      } else {
        andConditions.push({
          destination: { slug: query.cityId.toLowerCase() },
        });
      }
    }

    if (query.search) {
      andConditions.push({
        OR: [
          { name: { contains: query.search, mode: "insensitive" } },
          { summary: { contains: query.search, mode: "insensitive" } },
          { description: { contains: query.search, mode: "insensitive" } },
        ],
      });
    }

    const where = andConditions.length > 0 ? { AND: andConditions } : {};

    const [spots, total] = await Promise.all([
      prisma.spot.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "asc" },
      }),
      prisma.spot.count({ where }),
    ]);

    const data = spots.map((spot) => ({
      id: spot.slug,
      slug: spot.slug,
      name: spot.name,
      shortDescription: spot.summary,
      imageUrl: spot.coverImageUrl,
      imageAlt: spot.name,
      href: `/spots/${spot.slug}`,
    }));

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  async getSpotBySlug(slug: string) {
    const spot = await prisma.spot.findUnique({
      where: { slug },
      include: {
        elements: {
          orderBy: { order: "asc" },
        },
        nearbyRestaurants: {
          include: { restaurant: true },
        },
        nearbyHotels: {
          include: { hotel: true },
        },
      },
    });

    if (!spot) {
      throw new NotFoundError(`Spot '${slug}' not found`);
    }

    return {
      id: spot.slug,
      slug: spot.slug,
      name: spot.name,
      subtitle: spot.district,
      imageUrl: spot.coverImageUrl,
      imageAlt: spot.name,
      schedule: spot.schedule || "Lunes a Domingo 09:00 - 18:00",
      category: spot.category,
      history: spot.description,
      representativeElements: spot.elements.map((e) => ({
        id: e.id,
        title: e.title,
        description: e.description,
        imageUrl: e.imageUrl || spot.coverImageUrl,
        imageAlt: e.title,
      })),
      touristServices: spot.nearbyHotels.map((h) => ({
        id: h.hotel.slug,
        name: h.hotel.name,
        description: `${h.hotel.district} - ${h.hotel.stars} estrellas`,
        imageUrl: h.hotel.coverImageUrl,
        imageAlt: h.hotel.name,
      })),
      restaurants: spot.nearbyRestaurants.map((r) => ({
        id: r.restaurant.id,
        name: r.restaurant.name,
        description: `${r.restaurant.district} - ${r.restaurant.address}`,
        imageUrl:
          (r.restaurant as { imageUrl?: string | null }).imageUrl ||
          spot.coverImageUrl,
        imageAlt: r.restaurant.name,
      })),
    };
  }
}

export const spotService = new SpotService();
