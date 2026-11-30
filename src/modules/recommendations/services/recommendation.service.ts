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
        likesCount: 0,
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
          interactions: query.userIdentifier
            ? {
                where: {
                  userIdentifier: query.userIdentifier,
                  interactionType: "LIKE",
                },
                select: { id: true },
              }
            : false,
        },
      }),
    ]);

    const formatted = recommendations.map((rec: any) => ({
      id: rec.id,
      destinationId: rec.destinationId,
      authorName: rec.authorName,
      placeName: rec.placeName,
      message: rec.message,
      imageUrls: rec.imageUrls,
      likesCount: rec.likesCount ?? 0,
      isLiked: Array.isArray(rec.interactions) ? rec.interactions.length > 0 : false,
      status: rec.status,
      createdAt: rec.createdAt,
      updatedAt: rec.updatedAt,
      destination: rec.destination,
    }));

    return {
      data: formatted,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  async toggleLike(recommendationId: string, userIdentifier: string, action?: "like" | "unlike") {
    const recommendation = await prisma.recommendation.findUnique({
      where: { id: recommendationId },
    });

    if (!recommendation) {
      throw new NotFoundError(`Recommendation with id '${recommendationId}' was not found`);
    }

    const existingInteraction = await prisma.recommendationInteraction.findUnique({
      where: {
        recommendationId_userIdentifier_interactionType: {
          recommendationId,
          userIdentifier,
          interactionType: "LIKE",
        },
      },
    });

    let liked: boolean;

    if (action === "like") {
      if (!existingInteraction) {
        await prisma.$transaction([
          prisma.recommendationInteraction.create({
            data: {
              recommendationId,
              userIdentifier,
              interactionType: "LIKE",
            },
          }),
          prisma.recommendation.update({
            where: { id: recommendationId },
            data: { likesCount: { increment: 1 } },
          }),
        ]);
      }
      liked = true;
    } else if (action === "unlike") {
      if (existingInteraction) {
        await prisma.$transaction([
          prisma.recommendationInteraction.delete({
            where: { id: existingInteraction.id },
          }),
          prisma.recommendation.update({
            where: { id: recommendationId },
            data: { likesCount: { decrement: 1 } },
          }),
        ]);
      }
      liked = false;
    } else {
      // Toggle
      if (existingInteraction) {
        await prisma.$transaction([
          prisma.recommendationInteraction.delete({
            where: { id: existingInteraction.id },
          }),
          prisma.recommendation.update({
            where: { id: recommendationId },
            data: { likesCount: { decrement: 1 } },
          }),
        ]);
        liked = false;
      } else {
        await prisma.$transaction([
          prisma.recommendationInteraction.create({
            data: {
              recommendationId,
              userIdentifier,
              interactionType: "LIKE",
            },
          }),
          prisma.recommendation.update({
            where: { id: recommendationId },
            data: { likesCount: { increment: 1 } },
          }),
        ]);
        liked = true;
      }
    }

    const updated = await prisma.recommendation.findUnique({
      where: { id: recommendationId },
      select: { id: true, likesCount: true },
    });

    return {
      recommendationId,
      liked,
      likesCount: Math.max(0, updated?.likesCount ?? 0),
    };
  }
}

export const recommendationService = new RecommendationService();
