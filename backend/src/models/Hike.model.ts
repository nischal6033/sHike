import mongoose, { Document, Schema } from 'mongoose';

export interface IHikeDocument extends Document {
  _id: mongoose.Types.ObjectId;
  organizerId: mongoose.Types.ObjectId;
  title: string;
  description: string;
  trailName: string;
  location: {
    type: 'Point';
    coordinates: [number, number]; // [lng, lat]
  };
  locationName: string;
  difficulty: 'easy' | 'moderate' | 'hard' | 'expert';
  date: Date;
  duration: number; // minutes
  maxGroupSize: number;
  currentParticipants: number;
  requiredGear: string[];
  photoUrl?: string;
  minReputationScore: number;
  minVerificationLevel: 'none' | 'email' | 'phone' | 'id';
  status: 'open' | 'full' | 'cancelled' | 'completed';
  createdAt: Date;
  updatedAt: Date;
}

const HikeSchema = new Schema<IHikeDocument>(
  {
    organizerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, required: true, maxlength: 2000 },
    trailName: { type: String, required: true, trim: true, maxlength: 200 },
    location: {
      type: { type: String, enum: ['Point'], required: true },
      coordinates: { type: [Number], required: true }, // [lng, lat]
    },
    locationName: { type: String, required: true, trim: true },
    difficulty: {
      type: String,
      enum: ['easy', 'moderate', 'hard', 'expert'],
      required: true,
    },
    date: { type: Date, required: true },
    duration: { type: Number, required: true, min: 30, max: 10080 }, // 30min to 7 days
    maxGroupSize: { type: Number, required: true, min: 2, max: 50 },
    currentParticipants: { type: Number, default: 1, min: 0 }, // organizer counts as 1
    requiredGear: [{ type: String }],
    photoUrl: { type: String },
    minReputationScore: { type: Number, default: 0, min: 0, max: 5 },
    minVerificationLevel: {
      type: String,
      enum: ['none', 'email', 'phone', 'id'],
      default: 'email',
    },
    status: {
      type: String,
      enum: ['open', 'full', 'cancelled', 'completed'],
      default: 'open',
    },
  },
  {
    timestamps: true,
    toJSON: { transform(_doc, ret) { delete ret.__v; return ret; } },
  },
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
HikeSchema.index({ location: '2dsphere' });
HikeSchema.index({ status: 1, date: 1 });
HikeSchema.index({ organizerId: 1 });
HikeSchema.index({ difficulty: 1 });
HikeSchema.index({ date: 1 });

export const Hike = mongoose.model<IHikeDocument>('Hike', HikeSchema);
