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
          orderBy: [{ isFeatured: "desc" }, { updatedAt: "desc" }],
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
        dashboardSections: {
          orderBy: { sortOrder: "asc" },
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

    const savedSections = (destination as { dashboardSections?: Array<{
      sectionKey: string;
      title: string;
      href: string;
      variant: string;
      imageUrl: string | null;
      imageAlt: string | null;
      sortOrder: number;
    }> } | null)?.dashboardSections ?? [];

    const sectionMap = new Map(savedSections.map((s) => [s.sectionKey, s]));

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

    const spotsSection = sectionMap.get("spots");
    const gastronomySection = sectionMap.get("gastronomy");
    const routesSection = sectionMap.get("routes");
    const servicesSection = sectionMap.get("services");
    const recommendationsSection = sectionMap.get("recommendations");

    const navigationCards = [
      {
        id: "nav-spots",
        title: spotsSection?.title || "Atractivos turísticos",
        href: "/spots",
        variant: "photo" as const,
        imageUrl: spotsSection?.imageUrl || spots[0]?.coverImageUrl || fallbackImage,
        imageAlt: spotsSection?.imageAlt || "Atractivos turísticos de la ciudad",
        isCustomImage: Boolean(spotsSection?.imageUrl),
      },
      {
        id: "nav-gastronomia",
        title: gastronomySection?.title || "Gastronomía",
        href: "/gastronomia",
        variant: "photo" as const,
        imageUrl:
          gastronomySection?.imageUrl ||
          dishes[0]?.coverImageUrl ||
          fallbackImage,
        imageAlt:
          gastronomySection?.imageAlt || "Gastronomía tradicional y restaurantes",
        isCustomImage: Boolean(gastronomySection?.imageUrl),
      },
      {
        id: "nav-routes",
        title: routesSection?.title || "Mapas y rutas",
        href: "/routes",
        variant: "photo" as const,
        imageUrl:
          routesSection?.imageUrl || routes[0]?.coverImageUrl || fallbackImage,
        imageAlt:
          routesSection?.imageAlt || "Mapas turísticos y circuitos recomendados",
        isCustomImage: Boolean(routesSection?.imageUrl),
      },
      {
        id: "nav-services",
        title: servicesSection?.title || "Servicios turísticos",
        href: "/services",
        variant: "photo" as const,
        imageUrl:
          servicesSection?.imageUrl ||
          hotels[0]?.coverImageUrl ||
          fallbackImage,
        imageAlt:
          servicesSection?.imageAlt ||
          "Servicios de asistencia, transporte y turismo",
        isCustomImage: Boolean(servicesSection?.imageUrl),
      },
      {
        id: "nav-recomendaciones",
        title: recommendationsSection?.title || "Recomendaciones",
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
