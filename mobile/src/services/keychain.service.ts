import * as SecureStore from 'expo-secure-store';

const KEYS = {
  ACCESS_TOKEN: 'shike_access_token',
  REFRESH_TOKEN: 'shike_refresh_token',
  CRYPTO_SECRET_KEY: 'shike_crypto_secret_key',
  CRYPTO_PUBLIC_KEY: 'shike_crypto_public_key',
} as const;

export const keychainService = {
  // ─── Auth tokens ─────────────────────────────────────────────────────────

  async saveTokens(accessToken: string, refreshToken: string): Promise<void> {
    await Promise.all([
      SecureStore.setItemAsync(KEYS.ACCESS_TOKEN, accessToken),
      SecureStore.setItemAsync(KEYS.REFRESH_TOKEN, refreshToken),
    ]);
  },

  async getAccessToken(): Promise<string | null> {
    return SecureStore.getItemAsync(KEYS.ACCESS_TOKEN);
  },

  async getRefreshToken(): Promise<string | null> {
    return SecureStore.getItemAsync(KEYS.REFRESH_TOKEN);
  },

  async clearTokens(): Promise<void> {
    await Promise.all([
      SecureStore.deleteItemAsync(KEYS.ACCESS_TOKEN),
      SecureStore.deleteItemAsync(KEYS.REFRESH_TOKEN),
    ]);
  },

  // ─── E2E crypto keys ─────────────────────────────────────────────────────

  async saveCryptoKeyPair(publicKey: string, secretKey: string): Promise<void> {
    await Promise.all([
      SecureStore.setItemAsync(KEYS.CRYPTO_PUBLIC_KEY, publicKey),
      SecureStore.setItemAsync(KEYS.CRYPTO_SECRET_KEY, secretKey),
    ]);
  },

  async getCryptoPublicKey(): Promise<string | null> {
    return SecureStore.getItemAsync(KEYS.CRYPTO_PUBLIC_KEY);
  },

  async getCryptoSecretKey(): Promise<string | null> {
    return SecureStore.getItemAsync(KEYS.CRYPTO_SECRET_KEY);
  },

  async hasCryptoKeys(): Promise<boolean> {
    const [pk, sk] = await Promise.all([
      SecureStore.getItemAsync(KEYS.CRYPTO_PUBLIC_KEY),
      SecureStore.getItemAsync(KEYS.CRYPTO_SECRET_KEY),
    ]);
    return !!(pk && sk);
  },
};
