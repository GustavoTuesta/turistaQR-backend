import { prisma } from "../../../shared/database/prisma.js";
import { NotFoundError } from "../../../shared/errors/app-error.js";
import { GastronomyQuery } from "../schemas/gastronomy.schema.js";

export class GastronomyService {
  async getDishes(query: GastronomyQuery) {
    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const andConditions: any[] = [];

    if (query.category) {
      andConditions.push({
        category: { equals: query.category, mode: "insensitive" },
      });
    }

    if (query.search) {
      andConditions.push({
        OR: [
          { name: { contains: query.search, mode: "insensitive" } },
          { shortDescription: { contains: query.search, mode: "insensitive" } },
          { fullDescription: { contains: query.search, mode: "insensitive" } },
        ],
      });
    }

    const where = andConditions.length > 0 ? { AND: andConditions } : {};

    const [dishes, total] = await Promise.all([
      prisma.gastronomyDish.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "asc" },
      }),
      prisma.gastronomyDish.count({ where }),
    ]);

    const data = dishes.map((dish) => ({
      id: dish.slug,
      slug: dish.slug,
      name: dish.name,
      shortDescription: dish.shortDescription,
      imageUrl: dish.coverImageUrl,
      imageAlt: dish.name,
      href: `/gastronomia/${dish.slug}`,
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

  async getDishBySlug(slug: string) {
    const dish = await prisma.gastronomyDish.findUnique({
      where: { slug },
      include: {
        ingredients: true,
        recommendedRestaurants: {
          include: { restaurant: true },
        },
      },
    });

    if (!dish) {
      throw new NotFoundError(`Gastronomy dish '${slug}' not found`);
    }

    return {
      id: dish.slug,
      slug: dish.slug,
      name: dish.name,
      subtitle: dish.origin,
      imageUrl: dish.coverImageUrl,
      imageAlt: dish.name,
      category: dish.category,
      origin: dish.origin,
      history: dish.fullDescription,
      ingredients: dish.ingredients.map((i) => ({
        id: i.id,
        title: i.name,
        description: i.isOptional ? "Opcional" : "Ingrediente principal",
        imageUrl:
          (i as { imageUrl?: string | null }).imageUrl || dish.coverImageUrl,
        imageAlt: i.name,
      })),
      restaurants: dish.recommendedRestaurants.map((r) => ({
        id: r.restaurant.id,
        name: r.restaurant.name,
        description: r.notes || `${r.restaurant.district} - ${r.restaurant.address}`,
        imageUrl:
          (r.restaurant as { imageUrl?: string | null }).imageUrl ||
          dish.coverImageUrl,
        imageAlt: r.restaurant.name,
      })),
    };
  }
}

export const gastronomyService = new GastronomyService();
