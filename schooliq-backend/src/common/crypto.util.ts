import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
} from 'node:crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12;
const AUTH_TAG_LENGTH = 16;
const VERSION_PREFIX = 'v1';

function resolveEncryptionKey(env: NodeJS.ProcessEnv = process.env): Buffer {
  const secret = (
    env.DATA_ENCRYPTION_KEY ||
    env.BETTER_AUTH_SECRET ||
    env.JWT_SECRET ||
    ''
  ).trim();

  if (!secret || secret.length < 16) {
    throw new Error(
      'Missing or weak encryption key: set DATA_ENCRYPTION_KEY (or BETTER_AUTH_SECRET / JWT_SECRET, min 16 chars).'
    );
  }

  return createHash('sha256')
    .update(`schooliq-field-vault::${secret}`)
    .digest();
}

export function encryptSensitiveValue(plaintext: string): string {
  const clean = (plaintext || '').trim();
  if (!clean) return '';

  const key = resolveEncryptionKey();
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv(ALGORITHM, key, iv, {
    authTagLength: AUTH_TAG_LENGTH,
  });

  const encrypted = Buffer.concat([
    cipher.update(clean, 'utf8'),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();

  return [
    VERSION_PREFIX,
    iv.toString('base64url'),
    authTag.toString('base64url'),
    encrypted.toString('base64url'),
  ].join('.');
}

export function decryptSensitiveValue(ciphertext: string): string {
  const raw = (ciphertext || '').trim();
  if (!raw) return '';

  const parts = raw.split('.');
  if (parts.length !== 4 || parts[0] !== VERSION_PREFIX) {
    throw new Error('Unsupported or malformed encrypted payload.');
  }

  const key = resolveEncryptionKey();
  const iv = Buffer.from(parts[1], 'base64url');
  const authTag = Buffer.from(parts[2], 'base64url');
  const encrypted = Buffer.from(parts[3], 'base64url');

  const decipher = createDecipheriv(ALGORITHM, key, iv, {
    authTagLength: AUTH_TAG_LENGTH,
  });
  decipher.setAuthTag(authTag);

  const decrypted = Buffer.concat([
    decipher.update(encrypted),
    decipher.final(),
  ]);
  return decrypted.toString('utf8');
}

export function maskAccountNumber(accountNumber?: string | null): string {
  const clean = (accountNumber || '').replace(/\s+/g, '');
  if (!clean) return '';
  if (clean.length <= 4) return 'XXXX';
  return `${'X'.repeat(Math.min(8, clean.length - 4))}${clean.slice(-4)}`;
}

export function maskUpiVpa(upiVpa?: string | null): string {
  const clean = (upiVpa || '').trim();
  if (!clean) return '';
  const atIdx = clean.indexOf('@');
  if (atIdx <= 1) return '***';
  const handle = clean.slice(0, atIdx);
  const domain = clean.slice(atIdx);
  const prefix = handle.slice(0, Math.min(2, handle.length));
  return `${prefix}${'*'.repeat(Math.max(2, handle.length - prefix.length))}${domain}`;
}

