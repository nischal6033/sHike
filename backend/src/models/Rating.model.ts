import mongoose, { Document, Schema } from 'mongoose';

export interface IRatingDocument extends Document {
  _id: mongoose.Types.ObjectId;
  hikerId: mongoose.Types.ObjectId;    // user who gives the rating
  ratedUserId: mongoose.Types.ObjectId; // user being rated
  hikeId: mongoose.Types.ObjectId;
  rating: 1 | 2 | 3 | 4 | 5;
  review?: string;
  createdAt: Date;
  updatedAt: Date;
}

const RatingSchema = new Schema<IRatingDocument>(
  {
    hikerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    ratedUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    hikeId: { type: Schema.Types.ObjectId, ref: 'Hike', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    review: { type: String, maxlength: 1000 },
  },
  {
    timestamps: true,
    toJSON: { transform(_doc, ret) { delete ret.__v; return ret; } },
  },
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
// Prevent a user from rating the same person for the same hike twice
RatingSchema.index({ hikerId: 1, ratedUserId: 1, hikeId: 1 }, { unique: true });
RatingSchema.index({ ratedUserId: 1 });

export const Rating = mongoose.model<IRatingDocument>('Rating', RatingSchema);
