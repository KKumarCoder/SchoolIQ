import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import type { RoleScope } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service.js';
import type { JwtPayload } from '../auth/jwt.util.js';
import {
  ASSIGNABLE_SCHOOL_ROLES,
  type AssignableSchoolRole,
} from '../auth/tenant-context.util.js';
import { EmailNotificationService } from '../notifications/email-notification.service.js';

@Injectable()
export class SchoolUsersService {
  constructor(
    private readonly prisma: PrismaService,
    @Optional() private readonly notifications?: EmailNotificationService
  ) {}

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

      try {
        await this.prisma.auditLog?.create({
          data: {
            tenantId,
            userId: actor.sub,
            action: 'SCHOOL_USER_CREATED',
            resource: 'TenantMembership',
            details: {
              targetUserId: existingUser.id,
              targetEmail: existingUser.email,
              role,
            },
          },
        });
      } catch {}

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

    void this.notifications?.emit({
      eventKey: 'SCHOOL_USER_CREATED',
      tenantId,
      idempotencyKey: `SCHOOL_USER_CREATED:${created.membership.id}`,
      title: `New School User Added (${created.user.name} — ${created.membership.role})`,
      summary: `${created.user.name} (${created.user.email}) has been added to your school workspace with role ${created.membership.role}.`,
      actorUserId: actor.sub,
      actorEmail: actor.email,
      actorName: actor.name,
      audiences: ['PLATFORM_ADMIN', 'SCHOOL_ADMIN', 'ACTOR_USER'],
      extraRecipients: [
        {
          audience: 'ACTOR_USER',
          email: created.user.email,
          name: created.user.name,
          roleLabel: created.membership.role,
        },
      ],
      details: [
        { label: 'User Name', value: created.user.name },
        { label: 'Email', value: created.user.email },
        { label: 'Role', value: created.membership.role },
        { label: 'Designation', value: created.membership.designation || created.membership.role },
      ],
      ctaLabel: 'Manage School Users',
      ctaPath: '/settings/user-management',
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

    try {
      await this.prisma.auditLog?.create({
        data: {
          tenantId,
          userId: actor.sub,
          action: 'SCHOOL_USER_ROLE_UPDATED',
          resource: 'TenantMembership',
          details: {
            membershipId: updated.id,
            targetUserId: updated.user.id,
            targetEmail: updated.user.email,
            role: updated.role,
            isActive: updated.isActive,
          },
        },
      });
    } catch {}

    const deactivated = body?.isActive === false && existing.isActive === true;
    void this.notifications?.emit({
      eventKey: deactivated ? 'SCHOOL_USER_DEACTIVATED' : 'SCHOOL_USER_ROLE_UPDATED',
      tenantId,
      idempotencyKey: `SCHOOL_USER_UPDATE:${updated.id}:${updated.role}:${updated.isActive}:${Date.now()}`,
      title: deactivated
        ? `User Access Deactivated (${updated.user.name})`
        : `User Role & Access Updated (${updated.user.name})`,
      summary: deactivated
        ? `Portal access for ${updated.user.name} (${updated.user.email}) has been deactivated by ${actor.email}.`
        : `${updated.user.name} (${updated.user.email}) now holds role ${updated.role} (${updated.designation || updated.role}).`,
      actorUserId: actor.sub,
      actorEmail: actor.email,
      actorName: actor.name,
      audiences: deactivated
        ? ['PLATFORM_ADMIN', 'SCHOOL_ADMIN', 'ACTOR_USER']
        : ['SCHOOL_ADMIN', 'ACTOR_USER'],
      extraRecipients: [
        {
          audience: 'ACTOR_USER',
          email: updated.user.email,
          name: updated.user.name,
          roleLabel: updated.role,
        },
      ],
      details: [
        { label: 'User Email', value: updated.user.email },
        { label: 'Role', value: updated.role },
        { label: 'Account Status', value: updated.isActive ? 'ACTIVE' : 'INACTIVE' },
      ],
      ctaLabel: 'Open User Management',
      ctaPath: '/settings/user-management',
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

