import type { Request, Response } from 'express';
import { ratingService } from '../services/rating.service';
import { sendSuccess, sendCreated } from '../utils/apiResponse';
import { ApiError } from '../utils/apiError';
import { parsePagination } from '../utils/pagination';

export const ratingController = {
  async submitRating(req: Request, res: Response): Promise<void> {
    if (!req.user) throw ApiError.unauthorized();
    const { ratedUserId, hikeId, rating, review } = req.body as {
      ratedUserId: string;
      hikeId: string;
      rating: number;
      review?: string;
    };
    const result = await ratingService.submitRating(req.user.userId, ratedUserId, hikeId, rating, review);
    sendCreated(res, result, 'Rating submitted.');
  },

  async getUserRatings(req: Request, res: Response): Promise<void> {
    const pagination = parsePagination(
      (req.query as Record<string, string>).page,
      (req.query as Record<string, string>).limit,
    );
    const { ratings, total } = await ratingService.getUserRatings(req.params.userId, pagination);
    sendSuccess(res, ratings, 'Ratings retrieved.', 200, {
      page: pagination.page,
      limit: pagination.limit,
      total,
      totalPages: Math.ceil(total / pagination.limit),
    });
  },
};
