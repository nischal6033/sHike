import mongoose from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { Hike } from '../models/Hike.model';
import { Participant } from '../models/Participant.model';
import { User } from '../models/User.model';
import { ApiError } from '../utils/apiError';
import { env } from '../config/env';
import { kmToMeters, DEFAULT_SEARCH_RADIUS_KM } from '@shike/shared';
import type { PaginationParams } from '../utils/pagination';

const s3 = new S3Client({ region: env.S3_REGION });

export interface HikeFilters {
  latitude?: number;
  longitude?: number;
  radiusKm?: number;
  difficulty?: string;
  dateFrom?: Date;
  dateTo?: Date;
  status?: string;
}

export const hikeService = {
  async createHike(
    organizerId: string,
    data: {
      title: string;
      description: string;
      trailName: string;
      locationName: string;
      latitude: number;
      longitude: number;
      difficulty: string;
      date: string;
      duration: number;
      maxGroupSize: number;
      requiredGear?: string[];
      minReputationScore?: number;
      minVerificationLevel?: string;
    },
  ) {
    const hike = await Hike.create({
      organizerId,
      title: data.title,
      description: data.description,
      trailName: data.trailName,
      locationName: data.locationName,
      location: { type: 'Point', coordinates: [data.longitude, data.latitude] },
      difficulty: data.difficulty,
      date: new Date(data.date),
      duration: data.duration,
      maxGroupSize: data.maxGroupSize,
      requiredGear: data.requiredGear ?? [],
      minReputationScore: data.minReputationScore ?? 0,
      minVerificationLevel: data.minVerificationLevel ?? 'email',
      status: 'open',
    });
    return hike;
  },

  async discoverHikes(filters: HikeFilters, pagination: PaginationParams) {
    const query: Record<string, unknown> = {};

    // Geo search
    if (filters.latitude !== undefined && filters.longitude !== undefined) {
      const radiusMeters = kmToMeters(filters.radiusKm ?? DEFAULT_SEARCH_RADIUS_KM);
      query.location = {
        $nearSphere: {
          $geometry: { type: 'Point', coordinates: [filters.longitude, filters.latitude] },
          $maxDistance: radiusMeters,
        },
      };
    }

    if (filters.difficulty) query.difficulty = filters.difficulty;
    if (filters.status) query.status = filters.status;
    else query.status = { $in: ['open', 'full'] };

    const dateFilter: Record<string, Date> = {};
    if (filters.dateFrom) dateFilter.$gte = filters.dateFrom;
    if (filters.dateTo) dateFilter.$lte = filters.dateTo;
    else dateFilter.$gte = dateFilter.$gte ?? new Date(); // default: upcoming only
    if (Object.keys(dateFilter).length) query.date = dateFilter;

    const [hikes, total] = await Promise.all([
      Hike.find(query)
        .populate('organizerId', 'firstName lastName profilePhoto verificationBadges reputationScore')
        .skip(pagination.skip)
        .limit(pagination.limit)
        .lean(),
      Hike.countDocuments(query),
    ]);

    return { hikes, total };
  },

  async getHikeById(hikeId: string) {
    const hike = await Hike.findById(hikeId)
      .populate('organizerId', 'firstName lastName profilePhoto verificationBadges reputationScore');
    if (!hike) throw ApiError.notFound('Hike not found.');
    return hike;
  },

  async updateHike(
    hikeId: string,
    organizerId: string,
    updates: Partial<{
      title: string;
      description: string;
      trailName: string;
      locationName: string;
      difficulty: string;
      date: string;
      duration: number;
      maxGroupSize: number;
      requiredGear: string[];
      minReputationScore: number;
      minVerificationLevel: string;
    }>,
  ) {
    const hike = await Hike.findOne({ _id: hikeId, organizerId });
    if (!hike) throw ApiError.notFound('Hike not found or you are not the organizer.');

    if (hike.status === 'cancelled' || hike.status === 'completed') {
      throw ApiError.badRequest('Cannot edit a cancelled or completed hike.');
    }

    Object.assign(hike, {
      ...updates,
      ...(updates.date ? { date: new Date(updates.date) } : {}),
    });

    await hike.save();
    return hike;
  },

  async cancelHike(hikeId: string, organizerId: string): Promise<void> {
    const hike = await Hike.findOne({ _id: hikeId, organizerId });
    if (!hike) throw ApiError.notFound('Hike not found or you are not the organizer.');

    hike.status = 'cancelled';
    await hike.save();
  },

  async uploadHikePhoto(hikeId: string, organizerId: string, buffer: Buffer, mimeType: string): Promise<string> {
    const hike = await Hike.findOne({ _id: hikeId, organizerId });
    if (!hike) throw ApiError.notFound('Hike not found.');

    const ext = mimeType.split('/')[1] ?? 'jpg';
    const s3Key = `hike-photos/${hikeId}/${uuidv4()}.${ext}`;

    if (env.S3_BUCKET_NAME) {
      await s3.send(new PutObjectCommand({
        Bucket: env.S3_BUCKET_NAME,
        Key: s3Key,
        Body: buffer,
        ContentType: mimeType,
      }));
      const url = `https://${env.S3_BUCKET_NAME}.s3.${env.S3_REGION}.amazonaws.com/${s3Key}`;
      hike.photoUrl = url;
    } else {
      hike.photoUrl = `/uploads/${s3Key}`;
    }

    await hike.save();
    return hike.photoUrl;
  },
};
