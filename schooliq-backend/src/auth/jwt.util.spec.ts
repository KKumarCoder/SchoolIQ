import jwt from 'jsonwebtoken';
import { signToken, verifyToken, type JwtPayload } from './jwt.util.js';

describe('jwt.util', () => {
  const originalJwtSecret = process.env.JWT_SECRET;
  const originalBetterAuthSecret = process.env.BETTER_AUTH_SECRET;

  const samplePayload: JwtPayload = {
    sub: 'user-123',
    email: 'principal@school.edu',
    name: 'Dr. Sharma',
    userType: 'SCHOOL_USER',
    role: 'PRINCIPAL',
    tenantId: 'tenant-abc',
    schoolCode: 'SCH-01',
  };

  afterEach(() => {
    if (originalJwtSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalJwtSecret;
    }
    if (originalBetterAuthSecret === undefined) {
      delete process.env.BETTER_AUTH_SECRET;
    } else {
      process.env.BETTER_AUTH_SECRET = originalBetterAuthSecret;
    }
  });

  it('throws when no JWT secret is configured in environment', () => {
    delete process.env.JWT_SECRET;
    delete process.env.BETTER_AUTH_SECRET;

    expect(() => signToken(samplePayload)).toThrow(/JWT signing secret/);
    expect(() => verifyToken('any.token.here')).toThrow(/JWT signing secret/);
  });

  it('signs and verifies valid tokens using env secret', () => {
    process.env.JWT_SECRET = 'test_jwt_secret_1234567890';
    const token = signToken(samplePayload);
    const decoded = verifyToken(token);

    expect(decoded.sub).toBe('user-123');
    expect(decoded.tenantId).toBe('tenant-abc');
    expect(decoded.role).toBe('PRINCIPAL');
  });

  it('rejects tokens signed with a different secret or expired tokens', () => {
    process.env.JWT_SECRET = 'test_jwt_secret_1234567890';
    const tampered = jwt.sign(samplePayload, 'wrong_secret_1234567890');
    const expired = jwt.sign(samplePayload, process.env.JWT_SECRET, { expiresIn: '-1s' });

    expect(() => verifyToken(tampered)).toThrow();
    expect(() => verifyToken(expired)).toThrow(/expired/i);
  });
});

