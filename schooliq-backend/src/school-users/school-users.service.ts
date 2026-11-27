import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { RoleScope } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service.js';
import type { JwtPayload } from '../auth/jwt.util.js';
import {
  ASSIGNABLE_SCHOOL_ROLES,
  type AssignableSchoolRole,
} from '../auth/tenant-context.util.js';

@Injectable()
export class SchoolUsersService {
  constructor(private readonly prisma: PrismaService) {}

  private validateAssignableRole(
    rawRole: string,
    actorRole: string
  ): AssignableSchoolRole {
    const normalizedRole = (rawRole || '').trim().toUpperCase();
    if (normalizedRole === 'PLATFORM_SUPER_ADMIN') {
      throw new ForbiddenException(
        'Cannot assign PLATFORM_SUPER_ADMIN from a school tenant workspace.'
      );
    }

    if (
      !ASSIGNABLE_SCHOOL_ROLES.includes(normalizedRole as AssignableSchoolRole)
    ) {
      throw new BadRequestException(
        `Invalid school role "${rawRole}". Allowed roles: ${ASSIGNABLE_SCHOOL_ROLES.join(', ')}`
      );
    }

    if (normalizedRole === 'PRINCIPAL' && actorRole !== 'PRINCIPAL') {
      throw new ForbiddenException(
        'Only a Principal can assign the PRINCIPAL role.'
      );
    }

    return normalizedRole as AssignableSchoolRole;
  }

  async listByTenant(tenantId: string) {
    const memberships = await this.prisma.tenantMembership.findMany({
      where: {
        tenantId,
        role: { not: 'PLATFORM_SUPER_ADMIN' },
      },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        role: true,
        designation: true,
        isActive: true,
        createdAt: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return {
      success: true,
      count: memberships.length,
      users: memberships.map((m) => ({
        membershipId: m.id,
        userId: m.user.id,
        name: m.user.name,
        email: m.user.email,
        role: m.role,
        designation: m.designation,
        isActive: m.isActive,
        createdAt: m.createdAt,
      })),
    };
  }

  async createForTenant(
    tenantId: string,
    actor: JwtPayload,
    body: {
      name?: string;
      email?: string;
      password?: string;
      role?: string;
      designation?: string;
    }
  ) {
    const cleanName = (body?.name || '').trim();
    const cleanEmail = (body?.email || '').trim().toLowerCase();
    const cleanPassword = (body?.password || '').trim();
    const role = this.validateAssignableRole(body?.role || '', actor.role);

    if (!cleanName || !cleanEmail) {
      throw new BadRequestException('Name and email are required.');
    }

    const existingUser = await this.prisma.user.findUnique({
      where: { email: cleanEmail },
      include: {
        memberships: {
          where: { tenantId },
        },
      },
    });

    if (existingUser) {
      const duplicateRole = existingUser.memberships.find(
        (m) => m.role === (role as RoleScope)
      );
      if (duplicateRole) {
        throw new ConflictException(
          `User "${cleanEmail}" already holds role ${role} in this school.`
        );
      }

      const membership = await this.prisma.tenantMembership.create({
        data: {
          userId: existingUser.id,
          tenantId,
          role: role as RoleScope,
          designation: body?.designation?.trim() || role,
          isActive: true,
        },
      });

      return {
        success: true,
        user: {
          membershipId: membership.id,
          userId: existingUser.id,
          name: existingUser.name,
          email: existingUser.email,
          role: membership.role,
          designation: membership.designation,
          isActive: membership.isActive,
        },
      };
    }

    if (cleanPassword.length < 8) {
      throw new BadRequestException(
        'Password must be at least 8 characters long for new school users.'
      );
    }

    const hashedPassword = await bcrypt.hash(cleanPassword, 10);

    const created = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: cleanName,
          email: cleanEmail,
          emailVerified: true,
          accounts: {
            create: {
              providerId: 'credential',
              accountId: cleanEmail,
              password: hashedPassword,
            },
          },
        },
      });

      const membership = await tx.tenantMembership.create({
        data: {
          userId: user.id,
          tenantId,
          role: role as RoleScope,
          designation: body?.designation?.trim() || role,
          isActive: true,
        },
      });

      await tx.auditLog.create({
        data: {
          tenantId,
          userId: actor.sub,
          action: 'SCHOOL_USER_CREATED',
          resource: 'TenantMembership',
          details: {
            targetUserId: user.id,
            targetEmail: user.email,
            role,
          },
        },
      });

      return { user, membership };
    });

    return {
      success: true,
      user: {
        membershipId: created.membership.id,
        userId: created.user.id,
        name: created.user.name,
        email: created.user.email,
        role: created.membership.role,
        designation: created.membership.designation,
        isActive: created.membership.isActive,
      },
    };
  }

  async updateMembership(
    tenantId: string,
    actor: JwtPayload,
    membershipId: string,
    body: {
      role?: string;
      designation?: string;
      isActive?: boolean;
    }
  ) {
    const existing = await this.prisma.tenantMembership.findFirst({
      where: {
        id: membershipId,
        tenantId,
      },
    });

    if (!existing) {
      throw new NotFoundException(
        `School membership "${membershipId}" was not found in this tenant.`
      );
    }

    const updateData: {
      role?: RoleScope;
      designation?: string;
      isActive?: boolean;
    } = {};

    if (body?.role !== undefined) {
      updateData.role = this.validateAssignableRole(
        body.role,
        actor.role
      ) as RoleScope;
    }

    if (body?.designation !== undefined) {
      updateData.designation = body.designation.trim();
    }

    if (body?.isActive !== undefined) {
      if (existing.userId === actor.sub && body.isActive === false) {
        throw new BadRequestException(
          'You cannot deactivate your own active session membership.'
        );
      }
      updateData.isActive = Boolean(body.isActive);
    }

    const updated = await this.prisma.tenantMembership.update({
      where: { id: existing.id },
      data: updateData,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return {
      success: true,
      user: {
        membershipId: updated.id,
        userId: updated.user.id,
        name: updated.user.name,
        email: updated.user.email,
        role: updated.role,
        designation: updated.designation,
        isActive: updated.isActive,
      },
    };
  }
}

