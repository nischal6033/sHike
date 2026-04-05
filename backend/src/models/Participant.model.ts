import mongoose, { Document, Schema } from 'mongoose';

export interface IParticipantDocument extends Document {
  _id: mongoose.Types.ObjectId;
  hikeId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  status: 'joined' | 'pending' | 'declined';
  joinedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ParticipantSchema = new Schema<IParticipantDocument>(
  {
    hikeId: { type: Schema.Types.ObjectId, ref: 'Hike', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    status: {
      type: String,
      enum: ['joined', 'pending', 'declined'],
      default: 'pending',
    },
    joinedAt: { type: Date },
  },
  {
    timestamps: true,
    toJSON: { transform(_doc, ret) { delete ret.__v; return ret; } },
  },
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
// Prevent the same user from joining the same hike twice
ParticipantSchema.index({ hikeId: 1, userId: 1 }, { unique: true });
ParticipantSchema.index({ userId: 1 });
ParticipantSchema.index({ hikeId: 1, status: 1 });

export const Participant = mongoose.model<IParticipantDocument>(
  'Participant',
  ParticipantSchema,
);
