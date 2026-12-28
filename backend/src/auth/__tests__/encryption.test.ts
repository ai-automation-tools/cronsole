import { describe, it, expect, beforeEach } from 'vitest';
import crypto from 'crypto';
import { encrypt, decrypt, encryptWith, decryptWith, encryptConfig, decryptConfig } from '../encryption.js';

describe('Encryption Helpers', () => {
  const testConfig = { apiKey: 'sk-12345', secret: 'abcde' };

  it('should encrypt and decrypt a string', () => {
    const text = 'hello world';
    const encrypted = encrypt(text);
    expect(encrypted).not.toBe(text);
    expect(encrypted.split(':')).toHaveLength(4); // v2:iv:tag:data
    expect(encrypted.startsWith('v2:')).toBe(true);
    
    const decrypted = decrypt(encrypted);
    expect(decrypted).toBe(text);
  });

  it('should encrypt and decrypt a JSON object', () => {
    const encrypted = encryptConfig(testConfig);
    const decrypted = decryptConfig(encrypted);
    expect(decrypted).toEqual(testConfig);
  });

  it('should throw error for invalid format', () => {
    expect(() => decrypt('invalidformat')).toThrow('Invalid encrypted text format');
  });

  it('should refuse a shortened auth tag', () => {
    const [version, iv, tag, data] = encrypt('hello world').split(':');
    expect(() => decrypt(`${version}:${iv}:${tag.slice(0, 8)}:${data}`)).toThrow(/Invalid encrypted text format/);
  });

  // Written by the pre-v2 code (raw key, iv:tag:data). Every existing install holds these.
  it('still reads an unversioned value written with the raw key', () => {
    const key = 'a'.repeat(32);
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-gcm', Buffer.from(key), iv);
    const data = cipher.update('old secret', 'utf8', 'hex') + cipher.final('hex');
    const legacy = `${iv.toString('hex')}:${cipher.getAuthTag().toString('hex')}:${data}`;
    expect(decryptWith(key, legacy)).toBe('old secret');
  });

  it('takes a 64-character key', () => {
    const key = 'f'.repeat(64);
    expect(decryptWith(key, encryptWith(key, 'x'))).toBe('x');
  });

  it('should generate unique IVs for same input', () => {
    const text = 'same text';
    const enc1 = encrypt(text);
    const enc2 = encrypt(text);
    expect(enc1).not.toBe(enc2);
    expect(decrypt(enc1)).toBe(text);
    expect(decrypt(enc2)).toBe(text);
  });
});
