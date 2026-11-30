import { describe, it, expect } from "vitest";
import { limaDestination } from "../../../prisma/data/destination.js";
import { spotsData } from "../../../prisma/data/spots.js";
import { dishesData, restaurantsData } from "../../../prisma/data/gastronomy.js";
import { routesData } from "../../../prisma/data/routes.js";
import { hotelsData } from "../../../prisma/data/hotels.js";
import { qrCodesData } from "../../../prisma/data/qr-codes.js";
import { recommendationsData } from "../../../prisma/data/recommendations.js";

describe("Database Seed Data Fixtures Integrity (Tasks 3.1 & 3.3)", () => {
  it("should have valid Lima destination data", () => {
    expect(limaDestination.slug).toBe("lima");
    expect(limaDestination.name).toBe("Lima");
    expect(limaDestination.country).toBe("Peru");
    expect(limaDestination.heroImageUrl).toContain("turistaqr-assets-574317420991");
  });

  it("should have exactly 9 spots with complete attributes and representative elements", () => {
    expect(spotsData).toHaveLength(9);

    const slugs = new Set<string>();
    for (const spot of spotsData) {
      expect(spot.slug).toBeTruthy();
      expect(slugs.has(spot.slug)).toBe(false);
      slugs.add(spot.slug);

      expect(spot.name).toBeTruthy();
      expect(spot.category).toBeTruthy();
      expect(spot.district).toBeTruthy();
      expect(spot.summary).toBeTruthy();
      expect(spot.description).toBeTruthy();
      expect(typeof spot.latitude).toBe("number");
      expect(typeof spot.longitude).toBe("number");
      expect(spot.coverImageUrl).toContain("turistaqr-assets-574317420991");
      expect(spot.elements.length).toBeGreaterThan(0);

      // Verify representative element ordering
      spot.elements.forEach((el, idx) => {
        expect(el.order).toBe(idx + 1);
        expect(el.title).toBeTruthy();
        expect(el.description).toBeTruthy();
      });
    }
  });

  it("should have exactly 6 dishes and at least 12 restaurants in gastronomy", () => {
    expect(dishesData).toHaveLength(6);
    expect(restaurantsData.length).toBeGreaterThanOrEqual(12);

    const dishSlugs = new Set<string>();
    for (const dish of dishesData) {
      expect(dishSlugs.has(dish.slug)).toBe(false);
      dishSlugs.add(dish.slug);
      expect(dish.ingredients.length).toBeGreaterThan(0);
      expect(dish.restaurantNames.length).toBeGreaterThan(0);
    }

    const restNames = new Set<string>();
    for (const rest of restaurantsData) {
      expect(restNames.has(rest.name)).toBe(false);
      restNames.add(rest.name);
      expect(rest.address).toBeTruthy();
      expect(rest.district).toBeTruthy();
      expect(rest.rating).toBeGreaterThanOrEqual(1);
    }
  });

  it("should have exactly 3 circuits / routes with linked stops", () => {
    expect(routesData).toHaveLength(3);

    const routeSlugs = new Set<string>();
    for (const route of routesData) {
      expect(routeSlugs.has(route.slug)).toBe(false);
      routeSlugs.add(route.slug);
      expect(route.distanceKm).toBeGreaterThan(0);
      expect(route.durationMinutes).toBeGreaterThan(0);
      expect(route.googleMapsNavUrl).toContain("https://maps.google.com");
      expect(route.stops.length).toBeGreaterThanOrEqual(2);

      // Verify stop sequence
      route.stops.forEach((st, idx) => {
        expect(st.order).toBe(idx + 1);
        expect(st.title).toBeTruthy();
        expect(st.spotSlug).toBeTruthy();
      });
    }
  });

  it("should have exactly 12 hotels with amenities and facilities", () => {
    expect(hotelsData).toHaveLength(12);

    const hotelSlugs = new Set<string>();
    for (const hotel of hotelsData) {
      expect(hotelSlugs.has(hotel.slug)).toBe(false);
      hotelSlugs.add(hotel.slug);
      expect(hotel.stars).toBeGreaterThanOrEqual(3);
      expect(hotel.stars).toBeLessThanOrEqual(5);
      expect(hotel.pricePerNightEstimate).toBeGreaterThan(0);
      expect(hotel.amenities.length).toBeGreaterThan(0);
      expect(hotel.facilities.length).toBeGreaterThan(0);
    }
  });

  it("should have 19 unique QR codes covering destination, spots, routes, and dishes", () => {
    expect(qrCodesData).toHaveLength(19);

    const qrCodes = new Set<string>();
    for (const qr of qrCodesData) {
      expect(qrCodes.has(qr.code)).toBe(false);
      qrCodes.add(qr.code);
      expect(qr.redirectUri.startsWith("/")).toBe(true);
      expect(qr.targetSlug).toBeTruthy();
    }
  });

  it("should have exactly 3 initial Lima community recommendations", () => {
    expect(recommendationsData).toHaveLength(3);

    for (const rec of recommendationsData) {
      expect(rec.authorName).toBeTruthy();
      expect(rec.placeName).toBeTruthy();
      expect(rec.message.length).toBeGreaterThanOrEqual(10);
      expect(rec.imageUrls.length).toBeGreaterThan(0);
      expect(rec.status).toBe("APPROVED");
    }
  });
});
