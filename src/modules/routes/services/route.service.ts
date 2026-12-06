import { prisma } from "../../../shared/database/prisma.js";
import { NotFoundError } from "../../../shared/errors/app-error.js";
import { RouteQuery } from "../schemas/route.schema.js";

function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours > 0 && mins > 0) return `${hours} h ${mins} min`;
  if (hours > 0) return `${hours} h`;
  return `${mins} min`;
}

export class RouteService {
  async getRoutes(query: RouteQuery) {
    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const andConditions: any[] = [];

    if (query.difficulty) {
      andConditions.push({
        difficulty: { equals: query.difficulty },
      });
    }

    if (query.search) {
      andConditions.push({
        OR: [
          { title: { contains: query.search, mode: "insensitive" } },
          { description: { contains: query.search, mode: "insensitive" } },
        ],
      });
    }

    const where = andConditions.length > 0 ? { AND: andConditions } : {};

    const [routes, total] = await Promise.all([
      prisma.route.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "asc" },
      }),
      prisma.route.count({ where }),
    ]);

    const data = routes.map((route) => ({
      id: route.slug,
      slug: route.slug,
      title: route.title,
      distance: `${route.distanceKm} km`,
      duration: formatDuration(route.durationMinutes),
      difficulty: route.difficulty as "Baja" | "Moderada" | "Alta",
      type: route.difficulty === "Baja" ? "Histórico y Cultural" : "Circuito Urbano",
      shortDescription: route.description,
      imageUrl: route.coverImageUrl,
      imageAlt: route.title,
      href: `/routes/${route.slug}`,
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

  async getRouteBySlug(slug: string) {
    const route = await prisma.route.findUnique({
      where: { slug },
      include: {
        stops: {
          orderBy: { order: "asc" },
          include: {
            spot: { select: { coverImageUrl: true } },
          },
        },
      },
    });

    if (!route) {
      throw new NotFoundError(`Route '${slug}' not found`);
    }

    let stops = route.stops.map((stop, index) => ({
      step: stop.order || index + 1,
      title: stop.title,
      description: stop.description || stop.title,
      estimatedTime: `${stop.stopDurationMinutes || 15} min`,
      imageUrl:
        (stop as { imageUrl?: string | null }).imageUrl ||
        (stop as { spot?: { coverImageUrl?: string | null } | null }).spot
          ?.coverImageUrl ||
        route.coverImageUrl,
      imageAlt: stop.title,
      mapsUrl: `https://www.google.com/maps/search/?api=1&query=${stop.latitude},${stop.longitude}`,
    }));

    // Ensure at least 2 stops for schema validity if stops are empty
    if (stops.length < 2) {
      if (stops.length === 0) {
        stops = [
          {
            step: 1,
            title: "Punto de Partida",
            description: "Inicio del recorrido",
            estimatedTime: "10 min",
            imageUrl: route.coverImageUrl,
            imageAlt: "Punto de Partida",
            mapsUrl: `https://www.google.com/maps/dir/?api=1`,
          },
          {
            step: 2,
            title: "Punto de Llegada",
            description: "Fin del circuito",
            estimatedTime: "15 min",
            imageUrl: route.coverImageUrl,
            imageAlt: "Punto de Llegada",
            mapsUrl: `https://www.google.com/maps/dir/?api=1`,
          },
        ];
      } else if (stops.length === 1) {
        stops.push({
          step: 2,
          title: "Punto Final",
          description: "Conclusión de la ruta",
          estimatedTime: "15 min",
          imageUrl: route.coverImageUrl,
          imageAlt: "Punto Final",
          mapsUrl: stops[0].mapsUrl,
        });
      }
    }

    return {
      id: route.slug,
      slug: route.slug,
      title: route.title,
      distance: `${route.distanceKm} km`,
      duration: formatDuration(route.durationMinutes),
      difficulty: route.difficulty as "Baja" | "Moderada" | "Alta",
      type: route.difficulty === "Baja" ? "Histórico y Cultural" : "Circuito Urbano",
      description: route.description,
      imageUrl: route.coverImageUrl,
      imageAlt: route.title,
      recommendations: "Llevar calzado cómodo, protector solar y agua para el recorrido.",
      googleMapsNavUrl: route.googleMapsNavUrl || "https://www.google.com/maps/dir/?api=1",
      mapPreviewUrl: route.coverImageUrl,
      stops,
    };
  }
}

export const routeService = new RouteService();
