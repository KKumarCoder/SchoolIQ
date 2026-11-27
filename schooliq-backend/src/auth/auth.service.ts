import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { createHash, timingSafeEqual } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service.js';
import { getMasterAdminConfig } from '../config/env.validation.js';
import { type JwtPayload, signToken } from './jwt.util.js';

function constantTimeMatch(a: string, b: string): boolean {
  const hashA = createHash('sha256').update(a).digest();
  const hashB = createHash('sha256').update(b).digest();
  return timingSafeEqual(hashA, hashB);
}

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async login(body: {
    username?: string;
    password?: string;
    schoolCode?: string;
    academicSession?: string;
    mode?: string;
  }) {
    const trimmedUser = (body?.username || '').trim().toLowerCase();
    const cleanPass = (body?.password || '').trim();
    const mode = (body?.mode || 'SCHOOL').trim().toUpperCase();

    if (!trimmedUser || !cleanPass) {
      throw new BadRequestException('Email/username and password are required.');
    }

    const { email: masterAdminEmail, password: masterAdminPassword } =
      getMasterAdminConfig();

    // 1. Dedicated Platform Super Admin authentication path
    if (mode === 'MASTER_ADMIN') {
      const emailOk = constantTimeMatch(trimmedUser, masterAdminEmail);
      const passOk = constantTimeMatch(cleanPass, masterAdminPassword);

      if (!emailOk || !passOk) {
        throw new UnauthorizedException(
          'Incorrect Master Admin credentials. Access denied.'
        );
      }

      const token = signToken({
        sub: 'master-admin-01',
        email: masterAdminEmail,
        name: 'Platform Super Admin',
        userType: 'MASTER_ADMIN',
        role: 'PLATFORM_SUPER_ADMIN',
        tenantId: null,
        schoolCode: null,
      });

      return {
        success: true,
        token,
        userType: 'MASTER_ADMIN',
        redirectTo: '/master-admin',
        user: {
          id: 'master-admin-01',
          name: 'Platform Super Admin',
          email: masterAdminEmail,
          role: 'PLATFORM_SUPER_ADMIN',
        },
        message: 'Platform Super Admin authenticated.',
      };
    }

    // 2. Prevent Platform Super Admin from signing in via School Portal
    if (constantTimeMatch(trimmedUser, masterAdminEmail)) {
      throw new ForbiddenException(
        'Master Admin credentials detected. Please use the dedicated Master Admin Portal at /master-admin/login to sign in.'
      );
    }

    // 3. Optional School Code (present on dedicated /login?code=... links; omitted on main Email+Password login)
    const normalizedSchoolCode = (body?.schoolCode || '').trim().toUpperCase();

    // 4. Verify user, bcrypt hash, and strict tenant membership in Neon PostgreSQL
    let dbUser: any;
    try {
      dbUser = await this.prisma.user.findUnique({
        where: { email: trimmedUser },
        include: {
          accounts: {
            where: { providerId: 'credential' },
          },
          memberships: {
            where: { isActive: true },
            include: {
              tenant: {
                include: {
                  academicSessions: {
                    where: { isCurrent: true },
                    take: 1,
                  },
                  modules: {
                    where: { isEnabled: true },
                    include: {
                      module: {
                        select: { key: true },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      });
    } catch (dbError: unknown) {
      console.error('Database error during authentication:', dbError);
      throw new ServiceUnavailableException(
        'Authentication service is temporarily unavailable.'
      );
    }

    const credentialAccount = dbUser?.accounts?.[0];
    if (
      !dbUser ||
      !credentialAccount?.password ||
      !credentialAccount.password.startsWith('$2')
    ) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    const passwordMatches = await bcrypt.compare(
      cleanPass,
      credentialAccount.password
    );
    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    // 5. Enforce strict tenant isolation
    const allMemberships = dbUser.memberships || [];
    let membership: any;

    if (normalizedSchoolCode) {
      membership = allMemberships.find(
        (m: any) =>
          m.tenant?.schoolCode?.toUpperCase() === normalizedSchoolCode
      );
      if (!membership || !membership.tenant) {
        throw new ForbiddenException(
          'Your account is not authorized for the selected school tenant.'
        );
      }
    } else {
      const schoolMemberships = allMemberships.filter(
        (m: any) => m.role !== 'PLATFORM_SUPER_ADMIN' && m.tenant
      );
      if (schoolMemberships.length === 0) {
        if (allMemberships.some((m: any) => m.role === 'PLATFORM_SUPER_ADMIN')) {
          throw new ForbiddenException(
            'Platform Super Admin accounts cannot sign in to school tenant portals.'
          );
        }
        throw new ForbiddenException(
          'Your account is not linked to any school tenant.'
        );
      }
      if (schoolMemberships.length > 1) {
        throw new ForbiddenException(
          'Your email belongs to multiple schools. Please sign in using your dedicated school portal link.'
        );
      }
      membership = schoolMemberships[0];
    }

    if (membership.role === 'PLATFORM_SUPER_ADMIN') {
      throw new ForbiddenException(
        'Platform Super Admin accounts cannot sign in to school tenant portals.'
      );
    }

    if (membership.tenant.status !== 'ACTIVE') {
      throw new ForbiddenException(
        `School tenant "${membership.tenant.name}" is currently ${membership.tenant.status.toLowerCase()} and cannot be accessed.`
      );
    }

    const tenant = membership.tenant;
    const enabledModules: string[] = (tenant.modules || [])
      .map((tm: any) => tm.module?.key)
      .filter(Boolean);

    const token = signToken({
      sub: dbUser.id,
      email: dbUser.email,
      name: dbUser.name,
      userType: 'SCHOOL_USER',
      role: membership.role,
      tenantId: tenant.id,
      schoolCode: tenant.schoolCode,
    });

    return {
      success: true,
      token,
      userType: 'SCHOOL_USER',
      redirectTo: '/',
      user: {
        id: dbUser.id,
        name: dbUser.name,
        email: dbUser.email,
        role: membership.role,
        designation: membership.designation || membership.role,
      },
      tenant: {
        id: tenant.id,
        schoolCode: tenant.schoolCode,
        name: tenant.name,
        logoUrl: tenant.logoUrl,
        crestUrl: tenant.crestUrl,
        primaryColor: tenant.primaryColor,
        secondaryColor: tenant.secondaryColor,
        affiliationBoard: tenant.affiliationBoard,
        city: tenant.city,
        state: tenant.state,
        enabledModules,
      },
      schoolCode: tenant.schoolCode,
      academicSession:
        tenant.academicSessions?.[0]?.name ||
        body?.academicSession ||
        '2026 – 2027',
      message: 'School credentials verified successfully.',
    };
  }

  async getMe(currentUser: JwtPayload) {
    if (
      currentUser.userType === 'MASTER_ADMIN' &&
      currentUser.role === 'PLATFORM_SUPER_ADMIN'
    ) {
      const { email: masterAdminEmail } = getMasterAdminConfig();
      if (!constantTimeMatch((currentUser.email || '').toLowerCase(), masterAdminEmail)) {
        throw new UnauthorizedException('Master Admin session is invalid.');
      }

      return {
        success: true,
        userType: 'MASTER_ADMIN',
        user: {
          id: currentUser.sub,
          name: currentUser.name,
          email: masterAdminEmail,
          role: 'PLATFORM_SUPER_ADMIN',
        },
        tenant: null,
      };
    }

    if (!currentUser.sub || !currentUser.tenantId) {
      throw new UnauthorizedException('Invalid school user session.');
    }

    const membership = await this.prisma.tenantMembership.findFirst({
      where: {
        userId: currentUser.sub,
        tenantId: currentUser.tenantId,
        isActive: true,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        tenant: {
          include: {
            academicSessions: {
              where: { isCurrent: true },
              take: 1,
            },
            modules: {
              where: { isEnabled: true },
              include: {
                module: {
                  select: { key: true },
                },
              },
            },
          },
        },
      },
    });

    if (!membership || !membership.tenant || membership.tenant.status !== 'ACTIVE') {
      throw new UnauthorizedException(
        'Session is no longer active for this school tenant.'
      );
    }

    const tenant = membership.tenant;
    const enabledModules = (tenant.modules || [])
      .map((tm) => tm.module?.key)
      .filter(Boolean);

    return {
      success: true,
      userType: 'SCHOOL_USER',
      user: {
        id: membership.user.id,
        name: membership.user.name,
        email: membership.user.email,
        role: membership.role,
        designation: membership.designation || membership.role,
      },
      tenant: {
        id: tenant.id,
        schoolCode: tenant.schoolCode,
        name: tenant.name,
        logoUrl: tenant.logoUrl,
        crestUrl: tenant.crestUrl,
        primaryColor: tenant.primaryColor,
        secondaryColor: tenant.secondaryColor,
        affiliationBoard: tenant.affiliationBoard,
        city: tenant.city,
        state: tenant.state,
        enabledModules,
      },
      academicSession: tenant.academicSessions?.[0]?.name || '2026 – 2027',
    };
  }

  async getTenantBranding(codeOrSubdomain: string) {
    const clean = (codeOrSubdomain || '').trim();
    if (!clean) {
      throw new BadRequestException('Query parameter "code" is required.');
    }

    const tenant = await this.prisma.tenant.findFirst({
      where: {
        status: 'ACTIVE',
        OR: [
          { schoolCode: clean.toUpperCase() },
          { subdomain: { equals: clean, mode: 'insensitive' } },
        ],
      },
      select: {
        id: true,
        schoolCode: true,
        name: true,
        logoUrl: true,
        crestUrl: true,
        primaryColor: true,
        secondaryColor: true,
        affiliationBoard: true,
        city: true,
        state: true,
        academicSessions: {
          where: { isCurrent: true },
          take: 1,
          select: { name: true },
        },
      },
    });

    if (!tenant) {
      throw new NotFoundException('Active school tenant not found.');
    }

    return {
      success: true,
      tenant: {
        id: tenant.id,
        schoolCode: tenant.schoolCode,
        name: tenant.name,
        logoUrl: tenant.logoUrl,
        crestUrl: tenant.crestUrl,
        primaryColor: tenant.primaryColor,
        secondaryColor: tenant.secondaryColor,
        affiliationBoard: tenant.affiliationBoard,
        city: tenant.city,
        state: tenant.state,
        academicSession: tenant.academicSessions?.[0]?.name || '2026 – 2027',
      },
    };
  }
}
