import { v4 as uuidv4 } from 'uuid';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { User } from '../models/User.model';
import { EmergencyContact } from '../models/EmergencyContact.model';
import { ApiError } from '../utils/apiError';
import { env } from '../config/env';

const s3 = new S3Client({ region: env.S3_REGION });

export const userService = {
  async getPublicProfile(userId: string) {
    const user = await User.findById(userId).select(
      'firstName lastName profilePhoto bio skillLevel interests reputationScore verificationBadges createdAt',
    );
    if (!user) throw ApiError.notFound('User not found.');
    return user;
  },

  async updateProfile(
    userId: string,
    updates: {
      firstName?: string;
      lastName?: string;
      bio?: string;
      skillLevel?: string;
      interests?: string[];
      dateOfBirth?: string;
      location?: { latitude: number; longitude: number };
    },
  ) {
    const user = await User.findById(userId);
    if (!user) throw ApiError.notFound('User not found.');

    if (updates.firstName !== undefined) user.firstName = updates.firstName;
    if (updates.lastName !== undefined) user.lastName = updates.lastName;
    if (updates.bio !== undefined) user.bio = updates.bio;
    if (updates.skillLevel !== undefined) user.skillLevel = updates.skillLevel as typeof user.skillLevel;
    if (updates.interests !== undefined) user.interests = updates.interests;
    if (updates.dateOfBirth !== undefined) user.dateOfBirth = new Date(updates.dateOfBirth);
    if (updates.location) {
      user.location = {
        type: 'Point',
        coordinates: [updates.location.longitude, updates.location.latitude],
      };
    }

    await user.save();
    return user;
  },

  async uploadProfilePhoto(userId: string, fileBuffer: Buffer, mimeType: string): Promise<string> {
    const key = `profile-photos/${userId}/${uuidv4()}`;
    const extension = mimeType.split('/')[1] ?? 'jpg';
    const s3Key = `${key}.${extension}`;

    if (env.S3_BUCKET_NAME) {
      await s3.send(
        new PutObjectCommand({
          Bucket: env.S3_BUCKET_NAME,
          Key: s3Key,
          Body: fileBuffer,
          ContentType: mimeType,
        }),
      );
      const url = `https://${env.S3_BUCKET_NAME}.s3.${env.S3_REGION}.amazonaws.com/${s3Key}`;
      await User.findByIdAndUpdate(userId, { profilePhoto: url });
      return url;
    } else {
      // Dev fallback: return placeholder
      const url = `/uploads/${s3Key}`;
      await User.findByIdAndUpdate(userId, { profilePhoto: url });
      return url;
    }
  },

  async uploadPublicKey(userId: string, publicKey: string): Promise<void> {
    await User.findByIdAndUpdate(userId, { publicKey });
  },

  async getPublicKey(userId: string): Promise<string> {
    const user = await User.findById(userId).select('publicKey');
    if (!user) throw ApiError.notFound('User not found.');
    if (!user.publicKey) throw ApiError.notFound('This user has not set up end-to-end encryption.');
    return user.publicKey;
  },

  async addPushToken(userId: string, token: string): Promise<void> {
    await User.findByIdAndUpdate(userId, { $addToSet: { pushTokens: token } });
  },

  // ─── Emergency Contacts ───────────────────────────────────────────────────

  async getEmergencyContacts(userId: string) {
    return EmergencyContact.find({ userId }).sort({ createdAt: 1 });
  },

  async addEmergencyContact(
    userId: string,
    data: { name: string; phone: string; relationship: string },
  ) {
    const existing = await EmergencyContact.countDocuments({ userId });
    if (existing >= 5) throw ApiError.badRequest('Maximum 5 emergency contacts allowed.');
    const contact = await EmergencyContact.create({ userId, ...data });
    await User.findByIdAndUpdate(userId, { $addToSet: { emergencyContactIds: contact._id } });
    return contact;
  },

  async updateEmergencyContact(
    userId: string,
    contactId: string,
    data: Partial<{ name: string; phone: string; relationship: string }>,
  ) {
    const contact = await EmergencyContact.findOne({ _id: contactId, userId });
    if (!contact) throw ApiError.notFound('Emergency contact not found.');
    Object.assign(contact, data);
    await contact.save();
    return contact;
  },

  async deleteEmergencyContact(userId: string, contactId: string): Promise<void> {
    const contact = await EmergencyContact.findOneAndDelete({ _id: contactId, userId });
    if (!contact) throw ApiError.notFound('Emergency contact not found.');
    await User.findByIdAndUpdate(userId, { $pull: { emergencyContactIds: contact._id } });
  },
};
