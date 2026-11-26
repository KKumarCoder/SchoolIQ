import jwt from 'jsonwebtoken';

export interface JwtPayload {
  sub: string;
  email: string;
  name: string;
  userType: 'MASTER_ADMIN' | 'SCHOOL_USER';
  role: string;
  tenantId?: string | null;
  schoolCode?: string | null;
}

const JWT_SECRET =
  process.env.JWT_SECRET ||
  process.env.BETTER_AUTH_SECRET ||
  'schooliq_super_secret_jwt_key_2026_anvayrobo_prod';

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: '7d',
  });
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, JWT_SECRET) as JwtPayload;
}

