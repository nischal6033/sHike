import { generateKeyPair, encryptMessage, decryptMessage, encryptForGroup, decryptFromGroup } from '@shike/shared';
import { keychainService } from './keychain.service';

export const cryptoService = {
  /**
   * Initialise E2E keys on first app launch.
   * Generates a Curve25519 key pair, stores secret key in SecureStore.
   * Returns the public key (to be uploaded to the server).
   */
  async initializeKeys(): Promise<string> {
    const existing = await keychainService.hasCryptoKeys();
    if (existing) {
      const pk = await keychainService.getCryptoPublicKey();
      return pk!;
    }

    const { publicKey, secretKey } = await generateKeyPair();
    await keychainService.saveCryptoKeyPair(publicKey, secretKey);
    return publicKey;
  },

  async getPublicKey(): Promise<string | null> {
    return keychainService.getCryptoPublicKey();
  },

  async encryptForUser(
    plaintext: string,
    recipientPublicKey: string,
  ): Promise<{ encryptedContent: string; nonce: string }> {
    const secretKey = await keychainService.getCryptoSecretKey();
    if (!secretKey) throw new Error('Crypto keys not initialized. Call initializeKeys() first.');
    const { ciphertext, nonce } = await encryptMessage(plaintext, recipientPublicKey, secretKey);
    return { encryptedContent: ciphertext, nonce };
  },

  async decryptFromUser(
    encryptedContent: string,
    nonce: string,
    senderPublicKey: string,
  ): Promise<string> {
    const secretKey = await keychainService.getCryptoSecretKey();
    if (!secretKey) throw new Error('Crypto keys not initialized.');
    return decryptMessage({ ciphertext: encryptedContent, nonce }, senderPublicKey, secretKey);
  },

  async encryptForGroup(
    plaintext: string,
    recipients: Record<string, string>,
  ): Promise<Record<string, string>> {
    return encryptForGroup(plaintext, recipients);
  },

  async decryptFromGroup(
    sealedBox: string,
  ): Promise<string> {
    const publicKey = await keychainService.getCryptoPublicKey();
    const secretKey = await keychainService.getCryptoSecretKey();
    if (!publicKey || !secretKey) throw new Error('Crypto keys not initialized.');
    return decryptFromGroup(sealedBox, publicKey, secretKey);
  },
};
