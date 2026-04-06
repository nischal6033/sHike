export type ParticipantStatus = 'joined' | 'pending' | 'declined';

export interface IMessage {
  _id: string;
  senderId: string;
  recipientId?: string; // null for group hike chat
  hikeId?: string; // for group hike chat
  encryptedContent: string; // base64 ciphertext — server never sees plaintext
  nonce: string; // base64 nonce for NaCl box
  /** For group messages: map of recipientId → per-recipient sealed box */
  groupEncryptedKeys?: Record<string, string>;
  timestamp: Date;
  read: boolean;
  deletedBy: string[];
}

export interface IConversation {
  userId: string;
  firstName: string;
  lastName: string;
  profilePhoto?: string;
  lastMessage?: {
    encryptedContent: string;
    nonce: string;
    timestamp: Date;
    senderId: string;
  };
  unreadCount: number;
}

export interface IRating {
  _id: string;
  hikerId: string;
  ratedUserId: string;
  hikeId: string;
  rating: 1 | 2 | 3 | 4 | 5;
  review?: string;
  createdAt: Date;
}

export interface IParticipant {
  _id: string;
  hikeId: string;
  userId: string;
  status: ParticipantStatus;
  joinedAt: Date;
}

export interface IEmergencyContact {
  _id: string;
  userId: string;
  name: string;
  phone: string;
  relationship: string;
}
