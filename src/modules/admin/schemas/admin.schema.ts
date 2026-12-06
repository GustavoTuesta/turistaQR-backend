import { z } from "zod";

export const uuidParamSchema = z.object({
  id: z.string().uuid("Invalid UUID identifier"),
});

export const sectionKeyParamSchema = z.object({
  sectionKey: z.enum([
    "spots",
    "gastronomy",
    "routes",
    "services",
    "recommendations",
  ]),
});

const imageUrlSchema = z
  .string()
  .trim()
  .min(1, "Image URL is required")
  .max(2048);

const optionalImageUrlSchema = z
  .string()
  .trim()
  .max(2048)
  .nullable()
  .optional();

// --- Destinations & Dashboard Sections ---

export const updateDestinationSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  country: z.string().trim().min(2).max(80).optional(),
  tagline: z.string().trim().min(2).max(200).optional(),
  summary: z.string().trim().min(10).max(4000).optional(),
  heroImageUrl: imageUrlSchema.optional(),
});

export const upsertSectionSchema = z.object({
  title: z.string().trim().min(2).max(120),
  imageUrl: optionalImageUrlSchema,
  imageAlt: z.string().trim().max(255).nullable().optional(),
  sortOrder: z.number().int().min(0).max(50).optional(),
});

// --- Spots ---

const spotElementInputSchema = z.object({
  title: z.string().trim().min(1).max(150),
  description: z.string().trim().min(1).max(2000),
  imageUrl: optionalImageUrlSchema,
  order: z.number().int().min(0).optional(),
});

export const createSpotSchema = z.object({
  destinationId: z.string().uuid().optional(),
  slug: z.string().trim().min(2).max(120).optional(),
  name: z.string().trim().min(2).max(150),
  category: z.string().trim().min(2).max(80),
  district: z.string().trim().min(2).max(80),
  summary: z.string().trim().min(5).max(1000),
  description: z.string().trim().min(10).max(8000),
  latitude: z.number().min(-90).max(90).default(-12.046374),
  longitude: z.number().min(-180).max(180).default(-77.042793),
  coverImageUrl: imageUrlSchema,
  galleryImages: z.array(imageUrlSchema).default([]),
  schedule: z.string().trim().max(200).nullable().optional(),
  admissionFee: z.string().trim().max(200).nullable().optional(),
  isAccessible: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  elements: z.array(spotElementInputSchema).optional(),
});

export const updateSpotSchema = createSpotSchema.partial();

// --- Restaurants ---

export const createRestaurantSchema = z.object({
  name: z.string().trim().min(2).max(150),
  address: z.string().trim().min(3).max(255),
  district: z.string().trim().min(2).max(80),
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
  priceRange: z.string().trim().max(40).nullable().optional(),
  rating: z.number().min(0).max(5).nullable().optional(),
  imageUrl: optionalImageUrlSchema,
});

export const updateRestaurantSchema = createRestaurantSchema.partial();

// --- Gastronomy Dishes ---

const dishIngredientInputSchema = z.object({
  name: z.string().trim().min(1).max(120),
  isOptional: z.boolean().default(false),
  imageUrl: optionalImageUrlSchema,
});

const dishRestaurantInputSchema = z.object({
  restaurantId: z.string().uuid(),
  notes: z.string().trim().max(300).nullable().optional(),
});

export const createDishSchema = z.object({
  destinationId: z.string().uuid().optional(),
  slug: z.string().trim().min(2).max(120).optional(),
  name: z.string().trim().min(2).max(150),
  category: z.string().trim().min(2).max(80),
  origin: z.string().trim().min(2).max(120),
  shortDescription: z.string().trim().min(5).max(1000),
  fullDescription: z.string().trim().min(10).max(8000),
  coverImageUrl: imageUrlSchema,
  isFeatured: z.boolean().default(false),
  ingredients: z.array(dishIngredientInputSchema).optional(),
  recommendedRestaurants: z.array(dishRestaurantInputSchema).optional(),
});

export const updateDishSchema = createDishSchema.partial();

// --- Routes ---

const routeStopInputSchema = z.object({
  spotId: z.string().uuid().nullable().optional(),
  order: z.number().int().min(1),
  title: z.string().trim().min(2).max(150),
  description: z.string().trim().max(2000).nullable().optional(),
  imageUrl: optionalImageUrlSchema,
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  stopDurationMinutes: z.number().int().min(1).max(1440).nullable().optional(),
});

export const createRouteSchema = z.object({
  destinationId: z.string().uuid().optional(),
  slug: z.string().trim().min(2).max(120).optional(),
  title: z.string().trim().min(2).max(150),
  difficulty: z.string().trim().min(2).max(50),
  distanceKm: z.number().positive().max(1000),
  durationMinutes: z.number().int().positive().max(10080),
  description: z.string().trim().min(10).max(8000),
  coverImageUrl: imageUrlSchema,
  googleMapsNavUrl: z.string().trim().max(2048).nullable().optional(),
  isFeatured: z.boolean().default(false),
  stops: z.array(routeStopInputSchema).optional(),
});

export const updateRouteSchema = createRouteSchema.partial();

// --- Services / Hotels ---

const hotelAmenityInputSchema = z.object({
  name: z.string().trim().min(1).max(100),
  icon: z.string().trim().max(60).nullable().optional(),
});

const hotelFacilityInputSchema = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().max(1000).nullable().optional(),
  imageUrl: optionalImageUrlSchema,
});

export const createHotelSchema = z.object({
  destinationId: z.string().uuid().optional(),
  slug: z.string().trim().min(2).max(120).optional(),
  name: z.string().trim().min(2).max(150),
  district: z.string().trim().min(2).max(80),
  stars: z.number().int().min(1).max(5),
  address: z.string().trim().min(3).max(255),
  phone: z.string().trim().max(60).nullable().optional(),
  websiteUrl: z.string().trim().max(2048).nullable().optional(),
  latitude: z.number().min(-90).max(90).default(-12.1211),
  longitude: z.number().min(-180).max(180).default(-77.0294),
  coverImageUrl: imageUrlSchema,
  pricePerNightEstimate: z.number().nonnegative().max(100000).nullable().optional(),
  amenities: z.array(hotelAmenityInputSchema).optional(),
  facilities: z.array(hotelFacilityInputSchema).optional(),
});

export const updateHotelSchema = createHotelSchema.partial();

// --- Recommendations, Reviews, QR Codes ---

export const updateRecommendationSchema = z.object({
  status: z.enum(["APPROVED", "PENDING", "REJECTED"]),
});

export const updateReviewSchema = z.object({
  isApproved: z.boolean(),
});

export const createQrCodeSchema = z.object({
  code: z.string().trim().min(2).max(80),
  targetType: z.enum(["spot", "dish", "route", "hotel", "destination"]),
  targetSlug: z.string().trim().min(1).max(120),
  redirectUri: z.string().trim().min(1).max(255),
  plaqueLocation: z.string().trim().max(255).nullable().optional(),
  isActive: z.boolean().default(true),
});

export const updateQrCodeSchema = createQrCodeSchema.partial();
