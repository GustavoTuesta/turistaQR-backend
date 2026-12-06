import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/shared/utils/password.js";
import { limaDestination } from "./data/destination.js";
import { spotsData } from "./data/spots.js";
import { dishesData, restaurantsData } from "./data/gastronomy.js";
import { routesData } from "./data/routes.js";
import { hotelsData } from "./data/hotels.js";
import { qrCodesData } from "./data/qr-codes.js";
import { recommendationsData } from "./data/recommendations.js";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting TuristaQR Database Seed...");

  // 1. Destination
  console.log("Seeding Destination: Lima...");
  const destination = await prisma.destination.upsert({
    where: { slug: limaDestination.slug },
    update: {
      name: limaDestination.name,
      country: limaDestination.country,
      tagline: limaDestination.tagline,
      summary: limaDestination.summary,
      heroImageUrl: limaDestination.heroImageUrl,
    },
    create: {
      slug: limaDestination.slug,
      name: limaDestination.name,
      country: limaDestination.country,
      tagline: limaDestination.tagline,
      summary: limaDestination.summary,
      heroImageUrl: limaDestination.heroImageUrl,
    },
  });

  // 2. Restaurants (12 restaurants)
  console.log(`Seeding ${restaurantsData.length} Restaurants...`);
  const restaurantMap = new Map<string, string>();
  for (const r of restaurantsData) {
    const existing = await prisma.restaurant.findFirst({
      where: { name: r.name },
    });

    let restaurantId: string;
    if (existing) {
      const updated = await prisma.restaurant.update({
        where: { id: existing.id },
        data: {
          address: r.address,
          district: r.district,
          latitude: r.latitude,
          longitude: r.longitude,
          priceRange: r.priceRange,
          rating: r.rating,
        },
      });
      restaurantId = updated.id;
    } else {
      const created = await prisma.restaurant.create({
        data: {
          name: r.name,
          address: r.address,
          district: r.district,
          latitude: r.latitude,
          longitude: r.longitude,
          priceRange: r.priceRange,
          rating: r.rating,
        },
      });
      restaurantId = created.id;
    }
    restaurantMap.set(r.name, restaurantId);
  }

  // 3. Spots (9 spots)
  console.log(`Seeding ${spotsData.length} Spots and Representative Elements...`);
  const spotMap = new Map<string, string>();
  for (const s of spotsData) {
    const spot = await prisma.spot.upsert({
      where: { slug: s.slug },
      update: {
        destinationId: destination.id,
        name: s.name,
        category: s.category,
        district: s.district,
        summary: s.summary,
        description: s.description,
        latitude: s.latitude,
        longitude: s.longitude,
        coverImageUrl: s.coverImageUrl,
        galleryImages: s.galleryImages,
        schedule: s.schedule,
        admissionFee: s.admissionFee,
        isAccessible: s.isAccessible,
        isFeatured: s.isFeatured,
      },
      create: {
        destinationId: destination.id,
        slug: s.slug,
        name: s.name,
        category: s.category,
        district: s.district,
        summary: s.summary,
        description: s.description,
        latitude: s.latitude,
        longitude: s.longitude,
        coverImageUrl: s.coverImageUrl,
        galleryImages: s.galleryImages,
        schedule: s.schedule,
        admissionFee: s.admissionFee,
        isAccessible: s.isAccessible,
        isFeatured: s.isFeatured,
      },
    });

    spotMap.set(s.slug, spot.id);

    // Refresh elements idempotently
    await prisma.spotElement.deleteMany({
      where: { spotId: spot.id },
    });

    if (s.elements && s.elements.length > 0) {
      await prisma.spotElement.createMany({
        data: s.elements.map((el) => ({
          spotId: spot.id,
          title: el.title,
          description: el.description,
          imageUrl: el.imageUrl,
          order: el.order,
        })),
      });
    }
  }

  // 4. Gastronomy Dishes (6 dishes) & Relations
  console.log(`Seeding ${dishesData.length} Gastronomy Dishes & Ingredients...`);
  for (const d of dishesData) {
    const dish = await prisma.gastronomyDish.upsert({
      where: { slug: d.slug },
      update: {
        destinationId: destination.id,
        name: d.name,
        category: d.category,
        origin: d.origin,
        shortDescription: d.shortDescription,
        fullDescription: d.fullDescription,
        coverImageUrl: d.coverImageUrl,
        isFeatured: d.isFeatured,
      },
      create: {
        destinationId: destination.id,
        slug: d.slug,
        name: d.name,
        category: d.category,
        origin: d.origin,
        shortDescription: d.shortDescription,
        fullDescription: d.fullDescription,
        coverImageUrl: d.coverImageUrl,
        isFeatured: d.isFeatured,
      },
    });

    // Refresh ingredients idempotently
    await prisma.dishIngredient.deleteMany({
      where: { dishId: dish.id },
    });

    if (d.ingredients && d.ingredients.length > 0) {
      await prisma.dishIngredient.createMany({
        data: d.ingredients.map((ing) => ({
          dishId: dish.id,
          name: ing.name,
          isOptional: ing.isOptional ?? false,
        })),
      });
    }

    // Connect recommended restaurants
    for (const restName of d.restaurantNames) {
      const restaurantId = restaurantMap.get(restName);
      if (restaurantId) {
        await prisma.dishRestaurant.upsert({
          where: {
            dishId_restaurantId: {
              dishId: dish.id,
              restaurantId,
            },
          },
          update: {},
          create: {
            dishId: dish.id,
            restaurantId,
          },
        });
      }
    }
  }

  // 5. Routes (3 routes) & Stops
  console.log(`Seeding ${routesData.length} Circuits / Routes & Stops...`);
  for (const r of routesData) {
    const route = await prisma.route.upsert({
      where: { slug: r.slug },
      update: {
        destinationId: destination.id,
        title: r.title,
        difficulty: r.difficulty,
        distanceKm: r.distanceKm,
        durationMinutes: r.durationMinutes,
        description: r.description,
        coverImageUrl: r.coverImageUrl,
        googleMapsNavUrl: r.googleMapsNavUrl,
        isFeatured: r.isFeatured,
      },
      create: {
        destinationId: destination.id,
        slug: r.slug,
        title: r.title,
        difficulty: r.difficulty,
        distanceKm: r.distanceKm,
        durationMinutes: r.durationMinutes,
        description: r.description,
        coverImageUrl: r.coverImageUrl,
        googleMapsNavUrl: r.googleMapsNavUrl,
        isFeatured: r.isFeatured,
      },
    });

    // Refresh route stops idempotently
    await prisma.routeStop.deleteMany({
      where: { routeId: route.id },
    });

    if (r.stops && r.stops.length > 0) {
      await prisma.routeStop.createMany({
        data: r.stops.map((st) => ({
          routeId: route.id,
          spotId: st.spotSlug ? spotMap.get(st.spotSlug) ?? null : null,
          order: st.order,
          title: st.title,
          description: st.description,
          latitude: st.latitude,
          longitude: st.longitude,
          stopDurationMinutes: st.stopDurationMinutes,
        })),
      });
    }
  }

  // 6. Hotels (12 hotels) & Amenities / Facilities
  console.log(`Seeding ${hotelsData.length} Hotels with Amenities & Facilities...`);
  const hotelMap = new Map<string, string>();
  for (const h of hotelsData) {
    const hotel = await prisma.hotel.upsert({
      where: { slug: h.slug },
      update: {
        destinationId: destination.id,
        name: h.name,
        district: h.district,
        stars: h.stars,
        address: h.address,
        phone: h.phone,
        websiteUrl: h.websiteUrl,
        latitude: h.latitude,
        longitude: h.longitude,
        coverImageUrl: h.coverImageUrl,
        pricePerNightEstimate: h.pricePerNightEstimate,
      },
      create: {
        destinationId: destination.id,
        slug: h.slug,
        name: h.name,
        district: h.district,
        stars: h.stars,
        address: h.address,
        phone: h.phone,
        websiteUrl: h.websiteUrl,
        latitude: h.latitude,
        longitude: h.longitude,
        coverImageUrl: h.coverImageUrl,
        pricePerNightEstimate: h.pricePerNightEstimate,
      },
    });

    hotelMap.set(h.slug, hotel.id);

    // Refresh amenities idempotently
    await prisma.hotelAmenity.deleteMany({
      where: { hotelId: hotel.id },
    });

    if (h.amenities && h.amenities.length > 0) {
      await prisma.hotelAmenity.createMany({
        data: h.amenities.map((a) => ({
          hotelId: hotel.id,
          name: a.name,
          icon: a.icon,
        })),
      });
    }

    // Refresh facilities idempotently
    await prisma.hotelFacility.deleteMany({
      where: { hotelId: hotel.id },
    });

    if (h.facilities && h.facilities.length > 0) {
      await prisma.hotelFacility.createMany({
        data: h.facilities.map((f) => ({
          hotelId: hotel.id,
          title: f.title,
          description: f.description,
        })),
      });
    }
  }

  // 6.1 Link Spots with Nearby Restaurants and Nearby Hotels
  console.log("Seeding Spot Nearby Restaurants & Hotels relations...");
  for (const s of spotsData) {
    const spotId = spotMap.get(s.slug);
    if (!spotId) continue;

    await prisma.spotNearbyRestaurant.deleteMany({ where: { spotId } });
    await prisma.spotNearbyHotel.deleteMany({ where: { spotId } });

    if (s.nearbyRestaurantNames && s.nearbyRestaurantNames.length > 0) {
      for (const restName of s.nearbyRestaurantNames) {
        const restaurantId = restaurantMap.get(restName);
        if (restaurantId) {
          await prisma.spotNearbyRestaurant.create({
            data: {
              spotId,
              restaurantId,
              distanceMeters: 300,
            },
          });
        }
      }
    }

    if (s.nearbyHotelSlugs && s.nearbyHotelSlugs.length > 0) {
      for (const hotelSlug of s.nearbyHotelSlugs) {
        const hotelId = hotelMap.get(hotelSlug);
        if (hotelId) {
          await prisma.spotNearbyHotel.create({
            data: {
              spotId,
              hotelId,
              distanceMeters: 500,
            },
          });
        }
      }
    }
  }

  // 7. QR Codes (Default resolution items)
  console.log(`Seeding ${qrCodesData.length} QR Codes...`);
  for (const q of qrCodesData) {
    await prisma.qrCode.upsert({
      where: { code: q.code },
      update: {
        targetType: q.targetType,
        targetSlug: q.targetSlug,
        redirectUri: q.redirectUri,
        plaqueLocation: q.plaqueLocation,
        isActive: true,
      },
      create: {
        code: q.code,
        targetType: q.targetType,
        targetSlug: q.targetSlug,
        redirectUri: q.redirectUri,
        plaqueLocation: q.plaqueLocation,
        isActive: true,
      },
    });
  }

  // 8. Community Recommendations
  console.log(`Seeding ${recommendationsData.length} Community Recommendations...`);
  for (const rec of recommendationsData) {
    const existing = await prisma.recommendation.findFirst({
      where: {
        authorName: rec.authorName,
        placeName: rec.placeName,
      },
    });

    if (existing) {
      await prisma.recommendation.update({
        where: { id: existing.id },
        data: {
          destinationId: destination.id,
          message: rec.message,
          imageUrls: rec.imageUrls,
          status: rec.status ?? "APPROVED",
        },
      });
    } else {
      await prisma.recommendation.create({
        data: {
          destinationId: destination.id,
          authorName: rec.authorName,
          placeName: rec.placeName,
          message: rec.message,
          imageUrls: rec.imageUrls,
          status: rec.status ?? "APPROVED",
        },
      });
    }
  }

  // 9. Dashboard Sections
  console.log("Seeding Dashboard Sections...");
  const defaultSections = [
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
      imageUrl: "/images/City-navigation-perspective-map-with-two-point-directional-pin.webp",
      imageAlt: "Mapas turísticos y circuitos recomendados",
      sortOrder: 3,
    },
    {
      sectionKey: "services",
      title: "Servicios turísticos",
      href: "/services",
      variant: "photo",
      imageUrl: "/images/HILTON-LIMA-MIRAFLORES-Updated-2026-Hotel-Reviews-_Peru_.webp",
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
  ];

  for (const sec of defaultSections) {
    await prisma.dashboardSection.upsert({
      where: {
        destinationId_sectionKey: {
          destinationId: destination.id,
          sectionKey: sec.sectionKey,
        },
      },
      update: {},
      create: {
        destinationId: destination.id,
        sectionKey: sec.sectionKey,
        title: sec.title,
        href: sec.href,
        variant: sec.variant,
        imageUrl: sec.imageUrl,
        imageAlt: sec.imageAlt,
        sortOrder: sec.sortOrder,
      },
    });
  }

  // 10. Default Admin User
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@turistaqr.pe").trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "TuristaQRAdmin2026";
  const adminName = process.env.ADMIN_NAME || "Administrador TuristaQR";

  console.log(`Seeding Admin User (${adminEmail})...`);
  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {
      passwordHash: hashPassword(adminPassword),
      isActive: true,
    },
    create: {
      email: adminEmail,
      name: adminName,
      passwordHash: hashPassword(adminPassword),
      role: "ADMIN",
      isActive: true,
    },
  });

  console.log("✅ Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Error during seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
