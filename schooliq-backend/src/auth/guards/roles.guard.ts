import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator.js';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    const { user } = context.switchToHttp().getRequest();
    if (!user) {
      throw new ForbiddenException('User session not found.');
    }

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const hasRole = requiredRoles.includes(user.role);
    if (!hasRole) {
      throw new ForbiddenException(
        `Access denied. Role "${user.role}" does not have required permissions: [${requiredRoles.join(', ')}]`
      );
    }

    // Strict separation between Platform Super Admin and School-level users
    if (user.role === 'PLATFORM_SUPER_ADMIN') {
      if (user.userType !== 'MASTER_ADMIN') {
        throw new ForbiddenException('Invalid Master Admin session type.');
      }
      return true;
    }

    if (user.userType !== 'SCHOOL_USER' || !user.tenantId) {
      throw new ForbiddenException(
        'School user session with active tenant scope is required.'
      );
    }

    return true;
  }
}
