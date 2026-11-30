import { prisma } from "../../../shared/database/prisma.js";
import { NotFoundError } from "../../../shared/errors/app-error.js";
import { ReviewQuery, CreateReviewBody } from "../schemas/review.schema.js";

export class ReviewService {
  private async verifyTargetExists(targetType: string, targetSlug: string): Promise<boolean> {
    switch (targetType.toLowerCase()) {
      case "spot": {
        const spot = await prisma.spot.findUnique({ where: { slug: targetSlug } });
        return Boolean(spot);
      }
      case "route": {
        const route = await prisma.route.findUnique({ where: { slug: targetSlug } });
        return Boolean(route);
      }
      case "gastronomy":
      case "dish": {
        const dish = await prisma.gastronomyDish.findUnique({ where: { slug: targetSlug } });
        return Boolean(dish);
      }
      case "service":
      case "hotel": {
        const hotel = await prisma.hotel.findUnique({ where: { slug: targetSlug } });
        return Boolean(hotel);
      }
      default: {
        const [spot, route, dish, hotel] = await Promise.all([
          prisma.spot.findUnique({ where: { slug: targetSlug } }),
          prisma.route.findUnique({ where: { slug: targetSlug } }),
          prisma.gastronomyDish.findUnique({ where: { slug: targetSlug } }),
          prisma.hotel.findUnique({ where: { slug: targetSlug } }),
        ]);
        return Boolean(spot || route || dish || hotel);
      }
    }
  }

  async getReviews(query: ReviewQuery) {
    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const where = {
      targetType: query.targetType,
      targetSlug: query.targetSlug,
      isApproved: true,
    };

    const [aggregations, reviews] = await Promise.all([
      prisma.review.aggregate({
        where,
        _avg: { rating: true },
        _count: { id: true },
      }),
      prisma.review.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
    ]);

    const totalReviews = aggregations._count.id || 0;
    const rawAvg = aggregations._avg.rating;
    const ratingAverage = rawAvg !== null && rawAvg !== undefined ? Number(rawAvg.toFixed(1)) : 0;

    return {
      data: {
        ratingAverage,
        totalReviews,
        reviews,
      },
      pagination: {
        page,
        limit,
        total: totalReviews,
        totalPages: Math.ceil(totalReviews / limit) || 1,
      },
    };
  }

  async createReview(data: CreateReviewBody) {
    const targetExists = await this.verifyTargetExists(data.targetType, data.targetSlug);
    if (!targetExists) {
      throw new NotFoundError(
        `Target entity '${data.targetSlug}' of type '${data.targetType}' not found`
      );
    }

    const review = await prisma.review.create({
      data: {
        targetType: data.targetType,
        targetSlug: data.targetSlug,
        rating: data.rating,
        comment: data.comment,
        authorName: data.authorName || "Anónimo",
        isApproved: true,
      },
    });

    return review;
  }
}

export const reviewService = new ReviewService();
