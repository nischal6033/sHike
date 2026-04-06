import mongoose, { Document, Schema } from 'mongoose';

export interface IEmergencyContactDocument extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  name: string;
  phone: string;
  relationship: string;
  createdAt: Date;
  updatedAt: Date;
}

const EmergencyContactSchema = new Schema<IEmergencyContactDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    phone: { type: String, required: true, trim: true },
    relationship: { type: String, required: true, trim: true, maxlength: 50 },
  },
  {
    timestamps: true,
    toJSON: { transform(_doc, ret) { delete ret.__v; return ret; } },
  },
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
EmergencyContactSchema.index({ userId: 1 });

export const EmergencyContact = mongoose.model<IEmergencyContactDocument>(
  'EmergencyContact',
  EmergencyContactSchema,
);
