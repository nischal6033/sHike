/**
 * End-to-end encryption utilities using NaCl box cipher:
 * Curve25519 key exchange + XSalsa20 stream cipher + Poly1305 MAC
 *
 * Both backend (Node.js) and mobile (React Native / Expo) consume this module.
 * The secret key NEVER leaves the client device — it is stored in expo-secure-store
 * on mobile and never sent to the server.
 */
import _sodium from 'libsodium-wrappers';

/** Ensure libsodium is ready before any crypto operations */
export async function sodiumReady(): Promise<typeof _sodium> {
  await _sodium.ready;
  return _sodium;
}

export interface KeyPair {
  publicKey: string;  // base64
  secretKey: string;  // base64 — NEVER share or persist outside SecureStore
}

/** Generate a new Curve25519 key pair for a user */
export async function generateKeyPair(): Promise<KeyPair> {
  const sodium = await sodiumReady();
  const kp = sodium.crypto_box_keypair();
  return {
    publicKey: sodium.to_base64(kp.publicKey),
    secretKey: sodium.to_base64(kp.privateKey),
  };
}

export interface EncryptedMessage {
  ciphertext: string; // base64
  nonce: string;      // base64
}

/**
 * Encrypt a plaintext message from sender to recipient.
 * @param plaintext     UTF-8 message string
 * @param recipientPublicKey  base64 recipient Curve25519 public key
 * @param senderSecretKey     base64 sender Curve25519 secret key
 */
export async function encryptMessage(
  plaintext: string,
  recipientPublicKey: string,
  senderSecretKey: string,
): Promise<EncryptedMessage> {
  const sodium = await sodiumReady();
  const nonce = sodium.randombytes_buf(sodium.crypto_box_NONCEBYTES);
  const ciphertext = sodium.crypto_box_easy(
    plaintext,
    nonce,
    sodium.from_base64(recipientPublicKey),
    sodium.from_base64(senderSecretKey),
  );
  return {
    ciphertext: sodium.to_base64(ciphertext),
    nonce: sodium.to_base64(nonce),
  };
}

/**
 * Decrypt a message received from sender.
 * @param encrypted           ciphertext + nonce from EncryptedMessage
 * @param senderPublicKey     base64 sender Curve25519 public key
 * @param recipientSecretKey  base64 recipient Curve25519 secret key
 * @returns decrypted UTF-8 string
 * @throws if decryption fails (wrong keys or tampered message)
 */
export async function decryptMessage(
  encrypted: EncryptedMessage,
  senderPublicKey: string,
  recipientSecretKey: string,
): Promise<string> {
  const sodium = await sodiumReady();
  const decrypted = sodium.crypto_box_open_easy(
    sodium.from_base64(encrypted.ciphertext),
    sodium.from_base64(encrypted.nonce),
    sodium.from_base64(senderPublicKey),
    sodium.from_base64(recipientSecretKey),
  );
  return sodium.to_string(decrypted);
}

/**
 * Encrypt a message for a group using sealed boxes (anonymous encryption).
 * Each recipient gets their own sealed box containing the plaintext.
 * @param plaintext  UTF-8 message string
 * @param recipients Map of userId → base64 public key
 * @returns Map of userId → base64 sealed box
 */
export async function encryptForGroup(
  plaintext: string,
  recipients: Record<string, string>,
): Promise<Record<string, string>> {
  const sodium = await sodiumReady();
  const result: Record<string, string> = {};
  for (const [userId, publicKey] of Object.entries(recipients)) {
    const sealed = sodium.crypto_box_seal(
      plaintext,
      sodium.from_base64(publicKey),
    );
    result[userId] = sodium.to_base64(sealed);
  }
  return result;
}

/**
 * Decrypt your sealed box from a group message.
 * @param sealedBox        base64 sealed box addressed to you
 * @param recipientPublicKey  base64 your public key
 * @param recipientSecretKey  base64 your secret key
 */
export async function decryptFromGroup(
  sealedBox: string,
  recipientPublicKey: string,
  recipientSecretKey: string,
): Promise<string> {
  const sodium = await sodiumReady();
  const decrypted = sodium.crypto_box_seal_open(
    sodium.from_base64(sealedBox),
    sodium.from_base64(recipientPublicKey),
    sodium.from_base64(recipientSecretKey),
  );
  return sodium.to_string(decrypted);
}
