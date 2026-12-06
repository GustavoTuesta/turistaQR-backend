import { prisma } from "../../../shared/database/prisma.js";
import { NotFoundError } from "../../../shared/errors/app-error.js";
import { ServiceQuery } from "../schemas/service.schema.js";

export class ServiceService {
  async getServices(query: ServiceQuery) {
    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const andConditions: any[] = [];

    if (query.district) {
      andConditions.push({
        district: { equals: query.district, mode: "insensitive" },
      });
    }

    if (query.stars !== undefined) {
      andConditions.push({
        stars: { equals: query.stars },
      });
    }

    if (query.search) {
      andConditions.push({
        OR: [
          { name: { contains: query.search, mode: "insensitive" } },
          { address: { contains: query.search, mode: "insensitive" } },
          { district: { contains: query.search, mode: "insensitive" } },
        ],
      });
    }

    const where = andConditions.length > 0 ? { AND: andConditions } : {};

    const [hotels, total] = await Promise.all([
      prisma.hotel.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "asc" },
      }),
      prisma.hotel.count({ where }),
    ]);

    const data = hotels.map((hotel) => ({
      id: hotel.slug,
      slug: hotel.slug,
      name: hotel.name,
      district: hotel.district,
      stars: hotel.stars,
      shortDescription: `Hotel ${hotel.stars} estrellas situado en ${hotel.district}. ${hotel.address}`,
      imageUrl: hotel.coverImageUrl,
      imageAlt: hotel.name,
      href: `/services/${hotel.slug}`,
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

  async getServiceBySlug(slug: string) {
    const hotel = await prisma.hotel.findUnique({
      where: { slug },
      include: {
        amenities: true,
        facilities: true,
      },
    });

    if (!hotel) {
      throw new NotFoundError(`Service '${slug}' not found`);
    }

    return {
      id: hotel.slug,
      slug: hotel.slug,
      name: hotel.name,
      district: hotel.district,
      stars: hotel.stars,
      schedule: "Recepción 24 horas",
      imageUrl: hotel.coverImageUrl,
      imageAlt: hotel.name,
      description: `Hotel ${hotel.stars} estrellas situado en ${hotel.district}. Dirección: ${hotel.address}`,
      amenities: hotel.amenities.map((a) => a.name),
      facilities: hotel.facilities.map((f) => ({
        id: f.id,
        title: f.title,
        description: f.description || f.title,
        imageUrl:
          (f as { imageUrl?: string | null }).imageUrl || hotel.coverImageUrl,
        imageAlt: f.title,
      })),
      contact: {
        address: hotel.address,
        phone: hotel.phone || "+51 1 555-0100",
        mapsUrl: `https://www.google.com/maps/search/?api=1&query=${hotel.latitude},${hotel.longitude}`,
      },
    };
  }
}

export const serviceService = new ServiceService();
