import crypto from 'crypto';
// Reads a secret while loading, so it has to wait for secrets.ts to settle it. Being
// imported earlier by index.ts is not enough: a sibling import does not wait on a
// top-level await, and a first boot with no key died here.
import '../config/secrets.js';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16;
const TAG_LENGTH = 16;
/** Marks a value encrypted under the derived key. Without it, the key was used raw. */
export const CIPHERTEXT_VERSION = 'v2';

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY;

if (!ENCRYPTION_KEY || ENCRYPTION_KEY.length < 32) {
  throw new Error('ENCRYPTION_KEY must be at least 32 characters long');
}

// HKDF, not a password KDF: the key is random (64 hex characters when generated), not chosen by a person.
const derive = (key: string) => Buffer.from(crypto.hkdfSync('sha256', key, '', 'cronsole:stored-credential:v2', 32));

/**
 * Encrypts a string using AES-256-GCM
 */
export function encrypt(text: string): string {
  return encryptWith(ENCRYPTION_KEY!, text);
}

/** The same, under a key given by the caller. Only key rotation needs this. */
export function encryptWith(key: string, text: string): string {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, derive(key), iv);

  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  const tag = cipher.getAuthTag();
  
  // Format: v2:iv:tag:encrypted
  return `${CIPHERTEXT_VERSION}:${iv.toString('hex')}:${tag.toString('hex')}:${encrypted}`;
}

/**
 * Decrypts a string using AES-256-GCM
 */
export function decrypt(encryptedText: string): string {
  return decryptWith(ENCRYPTION_KEY!, encryptedText);
}

/** The same, under a key given by the caller. Only key rotation needs this. */
export function decryptWith(key: string, encryptedText: string): string {
  const parts = encryptedText.split(':');
  const versioned = parts[0] === CIPHERTEXT_VERSION;
  const [ivHex, tagHex, encryptedData] = versioned ? parts.slice(1) : parts;

  if (!ivHex || !tagHex || !encryptedData) {
    throw new Error('Invalid encrypted text format');
  }

  const iv = Buffer.from(ivHex, 'hex');
  const tag = Buffer.from(tagHex, 'hex');
  // GCM would verify a shortened tag too, which makes forging far cheaper.
  if (tag.length !== TAG_LENGTH) {
    throw new Error('Invalid encrypted text format');
  }
  // Unversioned values predate the derivation: the key's 32 characters were the AES key.
  const aesKey = versioned ? derive(key) : Buffer.from(key);
  const decipher = crypto.createDecipheriv(ALGORITHM, aesKey, iv, { authTagLength: TAG_LENGTH });
  
  decipher.setAuthTag(tag);
  
  let decrypted = decipher.update(encryptedData, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
}

/**
 * Encrypts a JSON object
 */
export function encryptConfig(config: object): string {
  return encrypt(JSON.stringify(config));
}

/**
 * Decrypts to a JSON object
 */
export function decryptConfig(encryptedConfig: string): any {
  return JSON.parse(decrypt(encryptedConfig));
}
