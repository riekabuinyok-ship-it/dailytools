import { createCipheriv, createDecipheriv, createHash, randomBytes, timingSafeEqual } from "crypto";

/** Thrown when the encryption key is missing or malformed. Never contains key material. */
export class SecretCryptoError extends Error {
  constructor(message: string) { super(message); this.name = "SecretCryptoError"; }
}

const VERSION = "v1";
const IV_BYTES = 12;
const TAG_BYTES = 16;

/**
 * Returns the dedicated 32-byte AES-256-GCM key from GSC_TOKEN_ENCRYPTION_KEY (base64).
 * Fails securely — callers must not fall back to an empty or derived key.
 */
export function getEncryptionKey(): Buffer {
  const raw = process.env.GSC_TOKEN_ENCRYPTION_KEY;
  if (!raw || !raw.trim()) throw new SecretCryptoError("GSC_TOKEN_ENCRYPTION_KEY is not set.");
  let key: Buffer;
  try { key = Buffer.from(raw.trim(), "base64"); } catch { throw new SecretCryptoError("GSC_TOKEN_ENCRYPTION_KEY is not valid base64."); }
  if (key.length !== 32) {
    throw new SecretCryptoError(`GSC_TOKEN_ENCRYPTION_KEY must decode to exactly 32 bytes (got ${key.length}). Generate one with: node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`);
  }
  return key;
}

export function isEncryptionKeyConfigured(): boolean {
  try { getEncryptionKey(); return true; } catch { return false; }
}

/** Encrypts a secret with AES-256-GCM. Output: v1.<iv>.<authTag>.<ciphertext>, all base64url. */
export function encryptSecret(plaintext: string): string {
  if (!plaintext) throw new SecretCryptoError("Nothing to encrypt.");
  const key = getEncryptionKey();
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [VERSION, iv.toString("base64url"), tag.toString("base64url"), ciphertext.toString("base64url")].join(".");
}

/** Decrypts a value produced by encryptSecret. Throws if the payload or key is wrong. */
export function decryptSecret(payload: string): string {
  if (!payload) throw new SecretCryptoError("Nothing to decrypt.");
  const key = getEncryptionKey();
  const parts = payload.split(".");
  if (parts.length !== 4 || parts[0] !== VERSION) throw new SecretCryptoError("Stored secret has an unexpected format.");
  const iv = Buffer.from(parts[1], "base64url");
  const tag = Buffer.from(parts[2], "base64url");
  const ciphertext = Buffer.from(parts[3], "base64url");
  if (iv.length !== IV_BYTES || tag.length !== TAG_BYTES) throw new SecretCryptoError("Stored secret is malformed.");
  try {
    const decipher = createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");
  } catch {
    // Authentication failure: wrong key or tampered ciphertext. Never leak the underlying reason.
    throw new SecretCryptoError("Stored secret could not be decrypted with the configured key.");
  }
}

/** Length-safe constant-time string comparison (digests are always 32 bytes). */
export function safeEqual(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a, "utf8").digest();
  const hb = createHash("sha256").update(b, "utf8").digest();
  return timingSafeEqual(ha, hb);
}
