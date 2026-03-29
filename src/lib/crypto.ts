import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12;
const AUTH_TAG_LENGTH = 16;
const KEY_LENGTH = 32;
const SALT = 'fluxbt-server-credentials';
const ENCRYPTED_PREFIX = 'enc:';

function getEncryptionKey(): Buffer | null {
  const secret = process.env.SERVER_CREDENTIALS_SECRET;
  if (!secret) return null;
  return scryptSync(secret, SALT, KEY_LENGTH);
}

export function encryptPassword(plaintext: string): string {
  const key = getEncryptionKey();
  if (!key) return plaintext;

  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv(ALGORITHM, key, iv);

  const encrypted = Buffer.concat([
    cipher.update(plaintext, 'utf8'),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();

  const payload = Buffer.concat([iv, authTag, encrypted]);
  return ENCRYPTED_PREFIX + payload.toString('base64');
}

export function decryptPassword(stored: string): string {
  if (!stored.startsWith(ENCRYPTED_PREFIX)) {
    return stored;
  }

  const key = getEncryptionKey();
  if (!key) {
    console.warn(
      'SERVER_CREDENTIALS_SECRET is not set but encrypted passwords exist. ' +
      'Set the environment variable to decrypt server credentials.',
    );
    return stored;
  }

  try {
    const payload = Buffer.from(stored.slice(ENCRYPTED_PREFIX.length), 'base64');
    const iv = payload.subarray(0, IV_LENGTH);
    const authTag = payload.subarray(IV_LENGTH, IV_LENGTH + AUTH_TAG_LENGTH);
    const ciphertext = payload.subarray(IV_LENGTH + AUTH_TAG_LENGTH);

    const decipher = createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);

    const decrypted = Buffer.concat([
      decipher.update(ciphertext),
      decipher.final(),
    ]);

    return decrypted.toString('utf8');
  } catch {
    return stored;
  }
}
