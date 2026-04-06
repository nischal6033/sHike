import { Hike } from '../models/Hike.model';
import { Participant } from '../models/Participant.model';
import { User } from '../models/User.model';
import { ApiError } from '../utils/apiError';
import { VERIFICATION_LEVEL_RANK } from '@shike/shared';
import type { VerificationLevel } from '@shike/shared';

export const participantService = {
  async joinHike(hikeId: string, userId: string) {
    const hike = await Hike.findById(hikeId);
    if (!hike) throw ApiError.notFound('Hike not found.');
    if (hike.status !== 'open') throw ApiError.badRequest(`Cannot join a ${hike.status} hike.`);

    // Check organizer isn't joining their own hike as participant
    if (hike.organizerId.toString() === userId) {
      throw ApiError.badRequest('You cannot join your own hike as a participant.');
    }

    // Check user meets requirements
    const user = await User.findById(userId);
    if (!user) throw ApiError.notFound('User not found.');

    if (user.reputationScore < hike.minReputationScore) {
      throw ApiError.forbidden(`This hike requires a minimum reputation score of ${hike.minReputationScore}.`);
    }

    const userVerificationLevel = getUserVerificationLevel(user);
    if (VERIFICATION_LEVEL_RANK[userVerificationLevel] < VERIFICATION_LEVEL_RANK[hike.minVerificationLevel as VerificationLevel]) {
      throw ApiError.forbidden(`This hike requires ${hike.minVerificationLevel} verification.`);
    }

    // Check capacity
    const existing = await Participant.findOne({ hikeId, userId });
    if (existing) {
      if (existing.status === 'declined') throw ApiError.forbidden('Your request to join was declined.');
      throw ApiError.conflict('You have already joined or requested to join this hike.');
    }

    if (hike.currentParticipants >= hike.maxGroupSize) {
      throw ApiError.badRequest('This hike is full.');
    }

    const participant = await Participant.create({ hikeId, userId, status: 'pending' });
    return participant;
  },

  async leaveHike(hikeId: string, userId: string): Promise<void> {
    const participant = await Participant.findOneAndDelete({ hikeId, userId });
    if (!participant) throw ApiError.notFound('You are not a participant of this hike.');

    if (participant.status === 'joined') {
      await Hike.findByIdAndUpdate(hikeId, { $inc: { currentParticipants: -1 } });
    }
  },

  async getParticipants(hikeId: string) {
    const hike = await Hike.findById(hikeId);
    if (!hike) throw ApiError.notFound('Hike not found.');

    return Participant.find({ hikeId, status: { $ne: 'declined' } })
      .populate('userId', 'firstName lastName profilePhoto skillLevel verificationBadges reputationScore')
      .sort({ joinedAt: 1 });
  },

  async approveParticipant(hikeId: string, organizerId: string, targetUserId: string) {
    const hike = await Hike.findOne({ _id: hikeId, organizerId });
    if (!hike) throw ApiError.notFound('Hike not found or you are not the organizer.');

    const participant = await Participant.findOne({ hikeId, userId: targetUserId });
    if (!participant) throw ApiError.notFound('Participant not found.');
    if (participant.status !== 'pending') throw ApiError.badRequest('Participant is not in pending status.');

    if (hike.currentParticipants >= hike.maxGroupSize) {
      throw ApiError.badRequest('Hike is full.');
    }

    participant.status = 'joined';
    participant.joinedAt = new Date();
    await participant.save();

    // Increment and check if now full
    const updated = await Hike.findByIdAndUpdate(
      hikeId,
      { $inc: { currentParticipants: 1 } },
      { new: true },
    );
    if (updated && updated.currentParticipants >= updated.maxGroupSize) {
      await Hike.findByIdAndUpdate(hikeId, { status: 'full' });
    }

    return participant;
  },

  async declineParticipant(hikeId: string, organizerId: string, targetUserId: string) {
    const hike = await Hike.findOne({ _id: hikeId, organizerId });
    if (!hike) throw ApiError.notFound('Hike not found or you are not the organizer.');

    const participant = await Participant.findOne({ hikeId, userId: targetUserId });
    if (!participant) throw ApiError.notFound('Participant not found.');

    participant.status = 'declined';
    await participant.save();
    return participant;
  },
};

function getUserVerificationLevel(user: {
  emailVerified: boolean;
  phoneVerified: boolean;
  idVerified: boolean;
}): VerificationLevel {
  if (user.idVerified) return 'id';
  if (user.phoneVerified) return 'phone';
  if (user.emailVerified) return 'email';
  return 'none';
}
