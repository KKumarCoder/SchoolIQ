import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../config/env.validation.js';

export interface JwtPayload {
  sub: string;
  email: string;
  name: string;
  userType: 'MASTER_ADMIN' | 'SCHOOL_USER';
  role: string;
  tenantId?: string | null;
  schoolCode?: string | null;
}

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: '7d',
  });
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, getJwtSecret()) as JwtPayload;
}
