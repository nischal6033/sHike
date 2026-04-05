export type SkillLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export type VerificationBadge =
  | 'email_verified'
  | 'phone_verified'
  | 'id_verified'
  | 'background_checked';

export interface GeoPoint {
  type: 'Point';
  coordinates: [number, number]; // [longitude, latitude]
}

export interface SocialProfile {
  provider: 'google' | 'facebook';
  providerId: string;
  email?: string;
}

export interface IUser {
  _id: string;
  email?: string;
  phone?: string;
  firstName: string;
  lastName: string;
  profilePhoto?: string;
  bio?: string;
  skillLevel: SkillLevel;
  interests: string[];
  location?: GeoPoint;
  dateOfBirth?: Date;
  socialProfiles: SocialProfile[];
  emailVerified: boolean;
  phoneVerified: boolean;
  idVerified: boolean;
  backgroundCheckPassed: boolean;
  reputationScore: number;
  verificationBadges: VerificationBadge[];
  twoFactorEnabled: boolean;
  publicKey?: string; // base64 Curve25519 public key for E2E messaging
  pushTokens: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IPublicUser {
  _id: string;
  firstName: string;
  lastName: string;
  profilePhoto?: string;
  bio?: string;
  skillLevel: SkillLevel;
  interests: string[];
  reputationScore: number;
  verificationBadges: VerificationBadge[];
  createdAt: Date;
}
