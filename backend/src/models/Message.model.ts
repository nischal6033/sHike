import mongoose, { Document, Schema } from 'mongoose';

export interface IMessageDocument extends Document {
  _id: mongoose.Types.ObjectId;
  senderId: mongoose.Types.ObjectId;
  recipientId?: mongoose.Types.ObjectId; // null for group hike chat
  hikeId?: mongoose.Types.ObjectId; // for group hike chat
  /** base64 NaCl box ciphertext — server never stores or processes plaintext */
  encryptedContent: string;
  /** base64 NaCl nonce */
  nonce: string;
  /** For group messages: map of recipientUserId → base64 sealed box */
  groupEncryptedKeys?: Map<string, string>;
  timestamp: Date;
  read: boolean;
  deletedBy: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const MessageSchema = new Schema<IMessageDocument>(
  {
    senderId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    recipientId: { type: Schema.Types.ObjectId, ref: 'User' },
    hikeId: { type: Schema.Types.ObjectId, ref: 'Hike' },
    encryptedContent: { type: String, required: true },
    nonce: { type: String, required: true },
    groupEncryptedKeys: { type: Map, of: String },
    timestamp: { type: Date, default: Date.now, required: true },
    read: { type: Boolean, default: false },
    deletedBy: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  },
  {
    timestamps: true,
    toJSON: { transform(_doc, ret) { delete ret.__v; return ret; } },
  },
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
MessageSchema.index({ senderId: 1, recipientId: 1, timestamp: -1 });
MessageSchema.index({ recipientId: 1, read: 1 });
MessageSchema.index({ hikeId: 1, timestamp: -1 });

export const Message = mongoose.model<IMessageDocument>('Message', MessageSchema);
