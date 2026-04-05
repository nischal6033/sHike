import mongoose from 'mongoose';
import { Rating } from '../models/Rating.model';
import { Participant } from '../models/Participant.model';
import { Hike } from '../models/Hike.model';
import { User } from '../models/User.model';
import { ApiError } from '../utils/apiError';
import type { PaginationParams } from '../utils/pagination';

export const ratingService = {
  async submitRating(
    hikerId: string,
    ratedUserId: string,
    hikeId: string,
    rating: number,
    review?: string,
  ) {
    if (hikerId === ratedUserId) throw ApiError.badRequest('You cannot rate yourself.');

    const hike = await Hike.findById(hikeId);
    if (!hike) throw ApiError.notFound('Hike not found.');

    // Hike must have passed
    if (new Date() < hike.date) {
      throw ApiError.badRequest('You can only rate participants after the hike date has passed.');
    }

    // Both users must have been joined participants (or organizer)
    const [hikerParticipation, ratedParticipation] = await Promise.all([
      Participant.findOne({ hikeId, userId: hikerId, status: 'joined' })
        .then(p => p ?? (hike.organizerId.toString() === hikerId ? true : null)),
      Participant.findOne({ hikeId, userId: ratedUserId, status: 'joined' })
        .then(p => p ?? (hike.organizerId.toString() === ratedUserId ? true : null)),
    ]);

    if (!hikerParticipation) throw ApiError.forbidden('You must have joined this hike to leave a rating.');
    if (!ratedParticipation) throw ApiError.badRequest('The rated user was not a participant of this hike.');

    const newRating = await Rating.create({ hikerId, ratedUserId, hikeId, rating, review });

    // Recompute and save rolling average reputation score
    const stats = await Rating.aggregate([
      { $match: { ratedUserId: new mongoose.Types.ObjectId(ratedUserId) } },
      { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);

    if (stats[0]) {
      await User.findByIdAndUpdate(ratedUserId, {
        reputationScore: Math.round(stats[0].avg * 10) / 10,
      });
    }

    return newRating;
  },

  async getUserRatings(userId: string, pagination: PaginationParams) {
    const [ratings, total] = await Promise.all([
      Rating.find({ ratedUserId: userId })
        .populate('hikerId', 'firstName lastName profilePhoto')
        .populate('hikeId', 'title date')
        .sort({ createdAt: -1 })
        .skip(pagination.skip)
        .limit(pagination.limit)
        .lean(),
      Rating.countDocuments({ ratedUserId: userId }),
    ]);
    return { ratings, total };
  },
};
