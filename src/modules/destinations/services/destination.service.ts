import { prisma } from "../../../shared/database/prisma.js";
import { NotFoundError } from "../../../shared/errors/app-error.js";
import { isUuid } from "../../../shared/utils/uuid.js";

export class DestinationService {
  async getWelcome(identifier: string) {
    const where = isUuid(identifier)
      ? { id: identifier }
      : { slug: identifier.toLowerCase() };

    const destination = await prisma.destination.findFirst({
      where,
    });

    if (!destination) {
      throw new NotFoundError(`Destination '${identifier}' not found`);
    }

    return {
      id: destination.slug,
      name: destination.name,
      tagline: destination.tagline,
      imageUrl: destination.heroImageUrl,
      imageAlt: `Panorámica de la ciudad de ${destination.name}`,
    };
  }

  async getDashboard(destinationQuery: string = "lima") {
    const where = isUuid(destinationQuery)
      ? { id: destinationQuery }
      : { slug: destinationQuery.toLowerCase() };

    const destination = await prisma.destination.findFirst({
      where,
      include: {
        spots: {
          take: 5,
          orderBy: { createdAt: "asc" },
        },
        gastronomyDishes: {
          take: 1,
          orderBy: { createdAt: "asc" },
        },
        routes: {
          take: 1,
          orderBy: { createdAt: "asc" },
        },
        hotels: {
          take: 1,
          orderBy: { createdAt: "asc" },
        },
      },
    });

    const cityName = destination?.name || "Lima";
    const subtitle = destination?.tagline || "Descubre los atractivos de la ciudad";
    const fallbackImage = destination?.heroImageUrl || "/images/cities/lima.jpg";

    const spots = destination?.spots || [];
    const dishes = destination?.gastronomyDishes || [];
    const routes = destination?.routes || [];
    const hotels = destination?.hotels || [];

    const highlights = spots.length > 0
      ? spots.map((spot) => ({
          id: spot.slug,
          title: spot.name,
          imageUrl: spot.coverImageUrl,
          imageAlt: spot.name,
        }))
      : [
          {
            id: "default-highlight-1",
            title: `Centro Histórico y Plaza Mayor de ${cityName}`,
            imageUrl: fallbackImage,
            imageAlt: `Centro histórico y Plaza Mayor de ${cityName}`,
          },
        ];

    const navigationCards = [
      {
        id: "nav-spots",
        title: "Atractivos turísticos",
        href: "/spots",
        variant: "photo" as const,
        imageUrl: spots[0]?.coverImageUrl || fallbackImage,
        imageAlt: "Atractivos turísticos de la ciudad",
      },
      {
        id: "nav-gastronomia",
        title: "Gastronomía",
        href: "/gastronomia",
        variant: "photo" as const,
        imageUrl: dishes[0]?.coverImageUrl || fallbackImage,
        imageAlt: "Gastronomía tradicional y restaurantes",
      },
      {
        id: "nav-routes",
        title: "Mapas y rutas",
        href: "/routes",
        variant: "photo" as const,
        imageUrl: routes[0]?.coverImageUrl || fallbackImage,
        imageAlt: "Mapas turísticos y circuitos recomendados",
      },
      {
        id: "nav-services",
        title: "Servicios turísticos",
        href: "/services",
        variant: "photo" as const,
        imageUrl: hotels[0]?.coverImageUrl || fallbackImage,
        imageAlt: "Servicios de asistencia, transporte y turismo",
      },
      {
        id: "nav-recomendaciones",
        title: "Recomendaciones",
        href: "/recomendaciones",
        variant: "banner" as const,
      },
    ];

    return {
      cityName,
      subtitle,
      highlights,
      navigationCards,
    };
  }
}

export const destinationService = new DestinationService();
