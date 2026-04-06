import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';
import { BCRYPT_ROUNDS } from '@shike/shared';

export interface IUserDocument extends Document {
  _id: mongoose.Types.ObjectId;
  email?: string;
  phone?: string;
  passwordHash?: string;
  firstName: string;
  lastName: string;
  profilePhoto?: string;
  bio?: string;
  skillLevel: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  interests: string[];
  location?: {
    type: 'Point';
    coordinates: [number, number]; // [lng, lat]
  };
  dateOfBirth?: Date;
  socialProfiles: Array<{
    provider: 'google' | 'facebook';
    providerId: string;
    email?: string;
  }>;
  emergencyContactIds: mongoose.Types.ObjectId[];
  emailVerified: boolean;
  phoneVerified: boolean;
  idVerified: boolean;
  backgroundCheckPassed: boolean;
  reputationScore: number;
  verificationBadges: string[];
  twoFactorEnabled: boolean;
  twoFactorSecret?: string;
  publicKey?: string; // base64 Curve25519 for E2E messaging
  pushTokens: string[];
  createdAt: Date;
  updatedAt: Date;
  // Methods
  comparePassword(plain: string): Promise<boolean>;
}

const UserSchema = new Schema<IUserDocument>(
  {
    email: { type: String, sparse: true, lowercase: true, trim: true },
    phone: { type: String, sparse: true, trim: true },
    passwordHash: { type: String },
    firstName: { type: String, required: true, trim: true, maxlength: 50 },
    lastName: { type: String, required: true, trim: true, maxlength: 50 },
    profilePhoto: { type: String },
    bio: { type: String, maxlength: 500 },
    skillLevel: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'expert'],
      default: 'beginner',
    },
    interests: [{ type: String }],
    location: {
      type: { type: String, enum: ['Point'] },
      coordinates: { type: [Number] }, // [lng, lat]
    },
    dateOfBirth: { type: Date },
    socialProfiles: [
      {
        provider: { type: String, enum: ['google', 'facebook'], required: true },
        providerId: { type: String, required: true },
        email: { type: String },
      },
    ],
    emergencyContactIds: [{ type: Schema.Types.ObjectId, ref: 'EmergencyContact' }],
    emailVerified: { type: Boolean, default: false },
    phoneVerified: { type: Boolean, default: false },
    idVerified: { type: Boolean, default: false },
    backgroundCheckPassed: { type: Boolean, default: false },
    reputationScore: { type: Number, default: 0, min: 0, max: 5 },
    verificationBadges: [{ type: String }],
    twoFactorEnabled: { type: Boolean, default: false },
    twoFactorSecret: { type: String, select: false },
    publicKey: { type: String },
    pushTokens: [{ type: String }],
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.passwordHash;
        delete ret.twoFactorSecret;
        delete ret.__v;
        return ret;
      },
    },
  },
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
UserSchema.index({ email: 1 }, { unique: true, sparse: true });
UserSchema.index({ phone: 1 }, { unique: true, sparse: true });
UserSchema.index({ location: '2dsphere' });
UserSchema.index({ reputationScore: -1 });

// ─── Pre-save hook: hash password if changed ─────────────────────────────────
UserSchema.pre('save', async function (next) {
  if (!this.isModified('passwordHash') || !this.passwordHash) return next();
  this.passwordHash = await bcrypt.hash(this.passwordHash, BCRYPT_ROUNDS);
  next();
});

// ─── Instance methods ─────────────────────────────────────────────────────────
UserSchema.methods.comparePassword = async function (plain: string): Promise<boolean> {
  if (!this.passwordHash) return false;
  return bcrypt.compare(plain, this.passwordHash);
};

export const User = mongoose.model<IUserDocument>('User', UserSchema);
