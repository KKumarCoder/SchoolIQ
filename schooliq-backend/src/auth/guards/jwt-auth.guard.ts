import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { verifyToken } from '../jwt.util.js';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization || request.headers['x-access-token'];

    if (!authHeader) {
      throw new UnauthorizedException('Authentication token is required. Please provide a valid Bearer token.');
    }

    const token = typeof authHeader === 'string' && authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : String(authHeader).trim();

    if (!token) {
      throw new UnauthorizedException('Bearer token is missing or malformed.');
    }

    try {
      const payload = verifyToken(token);
      request.user = payload;
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Invalid or expired token';
      throw new UnauthorizedException(`Authentication failed: ${msg}`);
    }
  }
}

