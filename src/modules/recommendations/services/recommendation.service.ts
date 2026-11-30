import { prisma } from "../../../shared/database/prisma.js";
import { NotFoundError } from "../../../shared/errors/app-error.js";
import {
  CreateRecommendationInput,
  QueryRecommendationsInput,
} from "../schemas/recommendation.schema.js";

export class RecommendationService {
  async create(data: CreateRecommendationInput) {
    if (data.destinationId) {
      const destination = await prisma.destination.findUnique({
        where: { id: data.destinationId },
      });
      if (!destination) {
        throw new NotFoundError(`Destination with id '${data.destinationId}' was not found`);
      }
    }

    const recommendation = await prisma.recommendation.create({
      data: {
        destinationId: data.destinationId,
        authorName: data.authorName,
        placeName: data.placeName,
        message: data.message,
        imageUrls: data.imageUrls || [],
        status: "APPROVED",
      },
    });

    return recommendation;
  }

  async findAll(query: QueryRecommendationsInput) {
    const page = query.page || 1;
    const limit = query.limit || 10;
    const skip = (page - 1) * limit;

    const where: any = {
      status: "APPROVED",
    };

    if (query.destination) {
      where.destinationId = query.destination;
    }

    if (query.search) {
      where.OR = [
        { placeName: { contains: query.search, mode: "insensitive" } },
        { authorName: { contains: query.search, mode: "insensitive" } },
        { message: { contains: query.search, mode: "insensitive" } },
      ];
    }

    const [total, recommendations] = await Promise.all([
      prisma.recommendation.count({ where }),
      prisma.recommendation.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          destination: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
      }),
    ]);

    return {
      data: recommendations,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }
}

export const recommendationService = new RecommendationService();
