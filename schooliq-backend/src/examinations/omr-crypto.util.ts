import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
} from 'node:crypto';

const TOKEN_PREFIX = 'omr1.';

function deriveEncryptionKey(): Buffer {
  const secret =
    process.env.OMR_TOKEN_ENCRYPTION_KEY ||
    process.env.JWT_SECRET ||
    'schooliq-omr-dev-fallback-secret-change-in-prod';
  return createHash('sha256').update(`omr-token-aes:${secret}`).digest();
}

/**
 * Generates an unpredictable, opaque CSPRNG OMR verification token.
 * Contains zero student PII, zero database IDs, zero tenant IDs, and zero answer keys.
 */
export function generateOpaqueOmrToken(): {
  rawToken: string;
  tokenHash: string;
  tokenEncrypted: string;
  tokenHint: string;
} {
  const entropy = randomBytes(24).toString('base64url');
  const rawToken = `${TOKEN_PREFIX}${entropy}`;
  const tokenHash = hashOmrToken(rawToken);
  const tokenEncrypted = encryptOmrToken(rawToken);
  const tokenHint = `...${rawToken.slice(-6)}`;
  return { rawToken, tokenHash, tokenEncrypted, tokenHint };
}

export function hashOmrToken(rawToken: string): string {
  return createHash('sha256').update(rawToken.trim()).digest('hex');
}

export function encryptOmrToken(rawToken: string): string {
  const key = deriveEncryptionKey();
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(rawToken, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('base64url')}.${tag.toString('base64url')}.${encrypted.toString('base64url')}`;
}

export function decryptOmrToken(ciphertext: string): string {
  const parts = String(ciphertext || '').split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed encrypted OMR token payload.');
  }
  const [ivB64, tagB64, dataB64] = parts;
  const key = deriveEncryptionKey();
  const iv = Buffer.from(ivB64, 'base64url');
  const tag = Buffer.from(tagB64, 'base64url');
  const data = Buffer.from(dataB64, 'base64url');
  const decipher = createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
}

export function formatOmrQrVerificationUrl(rawToken: string): string {
  const base = (
    process.env.OMR_VERIFY_BASE_URL || 'https://omr.schooliq.in/v/'
  ).replace(/\/+$/, '');
  return `${base}/${encodeURIComponent(rawToken)}`;
}

/**
 * Extracts raw token from either a full verification URL or direct token string.
 */
export function extractRawOmrToken(input: string): string {
  const trimmed = (input || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    try {
      const parsed = new URL(trimmed);
      const segments = parsed.pathname.split('/').filter(Boolean);
      const last = segments[segments.length - 1] || '';
      return decodeURIComponent(last);
    } catch {
      return '';
    }
  }
  return trimmed;
}

