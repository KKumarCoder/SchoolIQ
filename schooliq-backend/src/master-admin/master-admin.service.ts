import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import type { RoleScope } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service.js';
import type { JwtPayload } from '../auth/jwt.util.js';
import { PLATFORM_MODULE_CATALOG } from '../common/moduleCatalog.js';
import { EmailNotificationService } from '../notifications/email-notification.service.js';

const PLAN_COLOR_MAP: Record<string, string> = {
  ENTERPRISE: '#8B5CF6',
  PRO: '#0084FF',
  STARTER: '#10B981',
  BASIC: '#10B981',
  FREE: '#94A3B8',
};

const BOARD_COLORS: Record<string, string> = {
  CBSE: '#2563EB',
  ICSE: '#00BFA6',
  IB: '#6366F1',
  CAMBRIDGE: '#8B5CF6',
  STATE_BOARD: '#F59E0B',
};

@Injectable()
export class MasterAdminService {
  constructor(
    private readonly prisma: PrismaService,
    @Optional() private readonly notifications?: EmailNotificationService
  ) {}

  private async ensureCatalogModules() {
    const existing = await this.prisma.module.findMany({
      select: { id: true, key: true },
    });
    const existingKeys = new Set(existing.map((m) => m.key));
    const missing = PLATFORM_MODULE_CATALOG.filter(
      (m) => !existingKeys.has(m.key)
    );
    if (missing.length > 0) {
      await this.prisma.module.createMany({
        data: missing.map((m) => ({
          key: m.key,
          name: m.name,
          shortCode: m.shortCode,
          category: m.category,
          description: m.description,
          iconName: m.iconName,
          hardwareRequired: m.hardwareRequired || null,
          isActive: true,
        })),
        skipDuplicates: true,
      });
    }
  }

  private buildMonthBuckets(monthsBack = 6): Array<{
    key: string;
    label: string;
    endDate: Date;
  }> {
    const now = new Date();
    const result: Array<{ key: string; label: string; endDate: Date }> = [];
    for (let i = monthsBack - 1; i >= 0; i--) {
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
      const endOfMonth = new Date(
        Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0, 23, 59, 59, 999)
      );
      const label = d.toLocaleDateString('en-US', {
        month: 'short',
        timeZone: 'UTC',
      });
      const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
      result.push({ key, label, endDate: endOfMonth });
    }
    return result;
  }

  async getOverview() {
    await this.ensureCatalogModules();
    const now = new Date();
    const buckets = this.buildMonthBuckets(6);
    const earliestBucketStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1)
    );

    const [
      totalSchools,
      activeSchools,
      activeModules,
      totalUsers,
      activeSubscriptions,
      openTicketsCount,
      paidSubscriptionAgg,
      plans,
      subscriptionsByPlan,
      recentTenants,
      modules,
      recentAuditRows,
      tenantDates,
      userDates,
      moduleDates,
    ] = await Promise.all([
      this.prisma.tenant.count(),
      this.prisma.tenant.count({ where: { status: 'ACTIVE' } }),
      this.prisma.module.count({ where: { isActive: true } }),
      this.prisma.user.count(),
      this.prisma.tenantSubscription.count({
        where: { endDate: { gte: now } },
      }),
      this.prisma.supportTicket.count({
        where: { status: { in: ['OPEN', 'IN_PROGRESS'] } },
      }),
      this.prisma.tenantSubscription.aggregate({
        where: { paymentStatus: 'PAID' },
        _sum: { contractValue: true },
        _count: { _all: true },
      }),
      this.prisma.subscriptionPlan.findMany({
        orderBy: { annualPriceInr: 'asc' },
        select: { id: true, name: true, code: true },
      }),
      this.prisma.tenantSubscription.groupBy({
        by: ['planId'],
        _count: { _all: true },
      }),
      this.prisma.tenant.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          schoolCode: true,
          name: true,
          city: true,
          state: true,
          status: true,
          logoUrl: true,
          createdAt: true,
          _count: { select: { modules: true } },
          subscriptions: {
            take: 1,
            orderBy: { createdAt: 'desc' },
            select: {
              plan: { select: { name: true, code: true } },
            },
          },
        },
      }),
      this.prisma.module.findMany({
        where: { isActive: true },
        orderBy: { name: 'asc' },
        select: {
          id: true,
          key: true,
          name: true,
          shortCode: true,
          iconName: true,
          versions: {
            take: 1,
            orderBy: { releasedAt: 'desc' },
            select: { version: true },
          },
          _count: {
            select: {
              tenantModules: { where: { isEnabled: true } },
            },
          },
        },
      }),
      this.prisma.auditLog.findMany({
        take: 8,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          action: true,
          resource: true,
          details: true,
          createdAt: true,
          tenant: { select: { name: true, schoolCode: true } },
          user: { select: { name: true, email: true } },
        },
      }),
      this.prisma.tenant.findMany({
        where: { createdAt: { gte: earliestBucketStart } },
        select: { createdAt: true },
      }),
      this.prisma.user.findMany({
        where: { createdAt: { gte: earliestBucketStart } },
        select: { createdAt: true },
      }),
      this.prisma.tenantModule.findMany({
        where: { allocatedAt: { gte: earliestBucketStart }, isEnabled: true },
        select: { allocatedAt: true },
      }),
    ]);

    const subCountMap = new Map(
      subscriptionsByPlan.map((g) => [g.planId, g._count._all])
    );
    const totalSubCount = subscriptionsByPlan.reduce(
      (sum, g) => sum + g._count._all,
      0
    );

    const schoolsByPlan = plans.map((plan) => {
      const count = subCountMap.get(plan.id) || 0;
      const pct =
        totalSubCount > 0 ? ((count / totalSubCount) * 100).toFixed(1) : '0.0';
      return {
        code: plan.code,
        name: plan.name,
        count,
        percentage: `${pct}%`,
        color: PLAN_COLOR_MAP[plan.code.toUpperCase()] || '#0084FF',
      };
    });

    const baselineTenants = totalSchools - tenantDates.length;
    const baselineUsers = totalUsers - userDates.length;
    const monthlyUsage = buckets.map((bucket) => {
      const monthSchools = tenantDates.filter(
        (t) => t.createdAt <= bucket.endDate
      ).length;
      const monthUsers = userDates.filter(
        (u) => u.createdAt <= bucket.endDate
      ).length;
      const monthModules = moduleDates.filter(
        (m) => m.allocatedAt <= bucket.endDate
      ).length;
      return {
        month: bucket.label,
        schools: Math.max(0, baselineTenants + monthSchools),
        users: Math.max(0, baselineUsers + monthUsers),
        moduleUsage: monthModules,
      };
    });

    const paidCount = paidSubscriptionAgg._count?._all || 0;

    return {
      success: true,
      generatedAt: now.toISOString(),
      kpis: {
        totalSchools,
        activeSchools,
        activeModules,
        totalUsers,
        activeSubscriptions,
        openTicketsCount,
        revenue: {
          hasRecordedPayments: paidCount > 0,
          recordedRevenueInr:
            paidCount > 0
              ? Number(paidSubscriptionAgg._sum?.contractValue ?? 0)
              : null,
          paidSubscriptionsCount: paidCount,
          note:
            paidCount > 0
              ? 'Sum of recorded PAID tenant subscriptions'
              : 'No payment transactions recorded yet',
        },
      },
      monthlyUsage,
      schoolsByPlan,
      recentSchools: recentTenants.map((t) => ({
        id: t.id,
        schoolCode: t.schoolCode,
        name: t.name,
        city: t.city,
        state: t.state,
        status: t.status,
        logoUrl: t.logoUrl || null,
        modulesCount: t._count.modules,
        planName: t.subscriptions?.[0]?.plan?.name || 'Custom Plan',
        createdAt: t.createdAt,
      })),
      moduleLibrary: modules.map((m) => ({
        id: m.id,
        key: m.key,
        name: m.name,
        shortCode: m.shortCode,
        iconName: m.iconName,
        version: m.versions?.[0]?.version || 'v2.0.0',
        activeTenantsCount: m._count.tenantModules,
      })),
      recentActivities: recentAuditRows.map((a) => ({
        id: a.id,
        action: a.action,
        resource: a.resource,
        details: a.details,
        createdAt: a.createdAt,
        actorName: a.user?.name || 'Platform Super Admin',
        schoolName: a.tenant?.name || 'ANVAYROBO Platform',
        schoolCode: a.tenant?.schoolCode || 'PLATFORM',
      })),
    };
  }

  async getAnalytics() {
    const [totalSchools, boardGroups, modules, tenants, studentCounts] =
      await Promise.all([
        this.prisma.tenant.count(),
        this.prisma.tenant.groupBy({
          by: ['affiliationBoard'],
          _count: { _all: true },
        }),
        this.prisma.module.findMany({
          where: { isActive: true },
          orderBy: { name: 'asc' },
          select: {
            key: true,
            name: true,
            _count: {
              select: { tenantModules: { where: { isEnabled: true } } },
            },
          },
        }),
        this.prisma.tenant.findMany({
          orderBy: { createdAt: 'asc' },
          take: 12,
          select: {
            id: true,
            schoolCode: true,
            name: true,
            createdAt: true,
          },
        }),
        this.prisma.student.groupBy({
          by: ['tenantId'],
          where: { recordType: 'REGULAR' },
          _count: { _all: true },
        }),
      ]);

    const studentMap = new Map(
      studentCounts.map((s) => [s.tenantId, s._count._all])
    );

    const boardDistribution = boardGroups.map((g) => ({
      board: g.affiliationBoard,
      count: g._count._all,
      percentage:
        totalSchools > 0
          ? Math.round((g._count._all / totalSchools) * 100)
          : 0,
      color: BOARD_COLORS[g.affiliationBoard] || '#64748B',
    }));

    const moduleAdoption = modules.map((m) => ({
      key: m.key,
      module: m.name,
      schools: m._count.tenantModules,
      percentage:
        totalSchools > 0
          ? Math.round((m._count.tenantModules / totalSchools) * 100)
          : 0,
    }));

    const tenantEnrollments = tenants.map((t) => ({
      schoolCode: t.schoolCode,
      schoolName: t.name,
      students: studentMap.get(t.id) || 0,
    }));

    return {
      success: true,
      totalSchools,
      boardDistribution,
      moduleAdoption,
      tenantEnrollments,
    };
  }

  async listPlans() {
    const [plans, activeSubscriptionsCount] = await Promise.all([
      this.prisma.subscriptionPlan.findMany({
        orderBy: { annualPriceInr: 'asc' },
        include: {
          _count: {
            select: { subscriptions: true },
          },
        },
      }),
      this.prisma.tenantSubscription.count({
        where: { endDate: { gte: new Date() } },
      }),
    ]);

    return {
      success: true,
      activeSubscriptionsCount,
      plans: plans.map((p) => ({
        id: p.id,
        code: p.code,
        name: p.name,
        annualPriceInr: Number(p.annualPriceInr),
        maxStudents: p.maxStudents,
        maxStaff: p.maxStaff,
        features: Array.isArray(p.features) ? p.features : [],
        isActive: p.isActive,
        subscribersCount: p._count.subscriptions,
      })),
    };
  }

  async listAuditLogs(query: {
    page?: number | string;
    limit?: number | string;
    search?: string;
    action?: string;
    tenantId?: string;
  }) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 25));
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.action && query.action !== 'ALL') {
      where.action = query.action.trim();
    }
    if (query.tenantId) {
      where.tenantId = query.tenantId.trim();
    }
    if (query.search && query.search.trim()) {
      const q = query.search.trim();
      where.OR = [
        { action: { contains: q, mode: 'insensitive' } },
        { resource: { contains: q, mode: 'insensitive' } },
        { user: { name: { contains: q, mode: 'insensitive' } } },
        { user: { email: { contains: q, mode: 'insensitive' } } },
        { tenant: { name: { contains: q, mode: 'insensitive' } } },
        { tenant: { schoolCode: { contains: q, mode: 'insensitive' } } },
      ];
    }

    const [total, rows] = await Promise.all([
      this.prisma.auditLog.count({ where }),
      this.prisma.auditLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          tenantId: true,
          userId: true,
          action: true,
          resource: true,
          details: true,
          createdAt: true,
          tenant: { select: { schoolCode: true, name: true } },
          user: { select: { name: true, email: true } },
        },
      }),
    ]);

    return {
      success: true,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      items: rows.map((r) => ({
        id: r.id,
        createdAt: r.createdAt,
        actorName: r.user?.name || 'Platform Super Admin',
        actorEmail: r.user?.email || null,
        schoolName: r.tenant?.name || 'ANVAYROBO Platform',
        schoolCode: r.tenant?.schoolCode || 'PLATFORM',
        action: r.action,
        resource: r.resource,
        details: r.details,
      })),
    };
  }

  async listUsers(query: {
    page?: number | string;
    limit?: number | string;
    search?: string;
    scope?: string;
  }) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 25));
    const skip = (page - 1) * limit;
    const scope = (query.scope || 'ALL').trim().toUpperCase();

    const where: any = {};
    if (scope === 'INTERNAL_ORG') {
      where.role = 'PLATFORM_SUPER_ADMIN';
    } else if (scope === 'SCHOOL_ROLE') {
      where.role = { not: 'PLATFORM_SUPER_ADMIN' };
    }

    if (query.search && query.search.trim()) {
      const q = query.search.trim();
      where.OR = [
        { user: { name: { contains: q, mode: 'insensitive' } } },
        { user: { email: { contains: q, mode: 'insensitive' } } },
        { tenant: { name: { contains: q, mode: 'insensitive' } } },
        { tenant: { schoolCode: { contains: q, mode: 'insensitive' } } },
      ];
    }

    const [total, rows, internalCount, schoolMembershipsCount, totalUsersCount] =
      await Promise.all([
        this.prisma.tenantMembership.count({ where }),
        this.prisma.tenantMembership.findMany({
          where,
          skip,
          take: limit,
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
                emailVerified: true,
                createdAt: true,
              },
            },
            tenant: {
              select: {
                id: true,
                schoolCode: true,
                name: true,
              },
            },
          },
        }),
        this.prisma.tenantMembership.count({
          where: { role: 'PLATFORM_SUPER_ADMIN' },
        }),
        this.prisma.tenantMembership.count({
          where: { role: { not: 'PLATFORM_SUPER_ADMIN' } },
        }),
        this.prisma.user.count(),
      ]);

    return {
      success: true,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      summary: {
        totalUsers: totalUsersCount,
        internalCount,
        schoolMembershipsCount,
      },
      items: rows.map((m) => ({
        membershipId: m.id,
        userId: m.user.id,
        fullName: m.user.name,
        email: m.user.email,
        emailVerified: m.user.emailVerified,
        role: m.role,
        designation: m.designation,
        scope: m.role === 'PLATFORM_SUPER_ADMIN' ? 'INTERNAL_ORG' : 'SCHOOL_ROLE',
        isActive: m.isActive,
        tenantId: m.tenant?.id || null,
        tenantCode: m.tenant?.schoolCode || 'ANVAYROBO',
        tenantName: m.tenant?.name || 'ANVAYROBO Platform Org',
        createdAt: m.createdAt,
      })),
    };
  }

  async createUser(
    actor: JwtPayload,
    body: {
      name?: string;
      email?: string;
      password?: string;
      role?: string;
      designation?: string;
      tenantId?: string | null;
    }
  ) {
    const cleanName = (body?.name || '').trim();
    const cleanEmail = (body?.email || '').trim().toLowerCase();
    const cleanPassword = (body?.password || '').trim();
    const normalizedRole = (body?.role || 'PRINCIPAL').trim().toUpperCase();

    if (!cleanName || !cleanEmail || cleanPassword.length < 8) {
      throw new BadRequestException(
        'Name, valid email, and password (minimum 8 characters) are required.'
      );
    }

    const validRoles: RoleScope[] = [
      'PLATFORM_SUPER_ADMIN',
      'PRINCIPAL',
      'VICE_PRINCIPAL',
      'TEACHER',
      'FEE_ACCOUNTANT',
      'TRANSPORT_MANAGER',
      'LIBRARIAN',
      'GATE_OPERATOR',
      'STUDENT',
      'PARENT',
    ];
    if (!validRoles.includes(normalizedRole as RoleScope)) {
      throw new BadRequestException(`Invalid role "${normalizedRole}".`);
    }

    const isInternal = normalizedRole === 'PLATFORM_SUPER_ADMIN';
    const targetTenantId = isInternal ? null : (body?.tenantId || '').trim();
    if (!isInternal && !targetTenantId) {
      throw new BadRequestException(
        'School tenant is required for school-scoped user accounts.'
      );
    }

    if (targetTenantId) {
      const tenantExists = await this.prisma.tenant.findUnique({
        where: { id: targetTenantId },
        select: { id: true },
      });
      if (!tenantExists) {
        throw new NotFoundException('Target school tenant not found.');
      }
    }

    const existingUser = await this.prisma.user.findUnique({
      where: { email: cleanEmail },
      include: { memberships: true },
    });

    if (existingUser) {
      const dup = existingUser.memberships.find(
        (m) =>
          (m.tenantId || null) === (targetTenantId || null) &&
          m.role === (normalizedRole as RoleScope)
      );
      if (dup) {
        throw new ConflictException(
          `User "${cleanEmail}" already has role ${normalizedRole} in this scope.`
        );
      }
    }

    const hashedPassword = await bcrypt.hash(cleanPassword, 10);

    const result = await this.prisma.$transaction(async (tx) => {
      const user = existingUser
        ? existingUser
        : await tx.user.create({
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
          tenantId: targetTenantId || null,
          role: normalizedRole as RoleScope,
          designation: body?.designation?.trim() || normalizedRole,
          isActive: true,
        },
        include: {
          tenant: { select: { id: true, schoolCode: true, name: true } },
        },
      });

      await tx.auditLog.create({
        data: {
          tenantId: targetTenantId || null,
          action: 'MASTER_USER_CREATED',
          resource: 'User',
          details: {
            actorEmail: actor.email,
            targetUserId: user.id,
            targetEmail: user.email,
            role: normalizedRole,
          },
        },
      });

      return { user, membership };
    });

    void this.notifications?.emit({
      eventKey: isInternal ? 'PLATFORM_USER_CREATED' : 'SCHOOL_USER_CREATED',
      tenantId: targetTenantId || null,
      idempotencyKey: `USER_CREATED:${result.membership.id}`,
      title: isInternal
        ? `New Platform User Provisioned (${result.user.name})`
        : `New School Account Created (${result.user.name} — ${normalizedRole})`,
      summary: `${result.user.name} (${result.user.email}) has been provisioned with role ${normalizedRole}. Temporary passwords are excluded from security digests.`,
      actorUserId: actor.sub,
      actorEmail: actor.email,
      actorName: actor.name,
      audiences: isInternal
        ? ['PLATFORM_ADMIN', 'ACTOR_USER']
        : ['PLATFORM_ADMIN', 'SCHOOL_ADMIN', 'ACTOR_USER'],
      extraRecipients: [
        {
          audience: 'ACTOR_USER',
          email: result.user.email,
          name: result.user.name,
          roleLabel: normalizedRole,
        },
      ],
      details: [
        { label: 'User Name', value: result.user.name },
        { label: 'User Email', value: result.user.email },
        { label: 'Assigned Role', value: normalizedRole },
        { label: 'Designation', value: result.membership.designation || normalizedRole },
      ],
      ctaLabel: isInternal ? 'Open Platform Users' : 'Open User Directory',
      ctaPath: isInternal ? '/master-admin/users' : '/settings/user-management',
    });

    return {
      success: true,
      user: {
        membershipId: result.membership.id,
        userId: result.user.id,
        fullName: result.user.name,
        email: result.user.email,
        role: result.membership.role,
        designation: result.membership.designation,
        scope:
          result.membership.role === 'PLATFORM_SUPER_ADMIN'
            ? 'INTERNAL_ORG'
            : 'SCHOOL_ROLE',
        isActive: result.membership.isActive,
        tenantId: result.membership.tenant?.id || null,
        tenantCode: result.membership.tenant?.schoolCode || 'ANVAYROBO',
        tenantName:
          result.membership.tenant?.name || 'ANVAYROBO Platform Org',
        createdAt: result.membership.createdAt,
      },
    };
  }

  async resetUserPassword(
    actor: JwtPayload,
    userId: string,
    body: { newPassword?: string }
  ) {
    const cleanPassword = (body?.newPassword || '').trim();
    if (cleanPassword.length < 8) {
      throw new BadRequestException(
        'New password must be at least 8 characters long.'
      );
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true },
    });
    if (!user) {
      throw new NotFoundException('User account not found.');
    }

    const hashedPassword = await bcrypt.hash(cleanPassword, 10);

    await this.prisma.$transaction(async (tx) => {
      await tx.account.upsert({
        where: {
          providerId_accountId: {
            providerId: 'credential',
            accountId: user.email,
          },
        },
        update: { password: hashedPassword },
        create: {
          userId: user.id,
          providerId: 'credential',
          accountId: user.email,
          password: hashedPassword,
        },
      });

      await tx.auditLog.create({
        data: {
          tenantId: null,
          action: 'PASSWORD_RESET',
          resource: 'Account',
          details: {
            actorEmail: actor.email,
            targetUserId: user.id,
            targetEmail: user.email,
          },
        },
      });
    });

    const userMembership = await this.prisma.tenantMembership.findFirst({
      where: { userId: user.id, isActive: true },
      select: { tenantId: true, role: true },
    });

    void this.notifications?.emit({
      eventKey: 'SECURITY_PASSWORD_RESET',
      tenantId: userMembership?.tenantId || null,
      idempotencyKey: `PASSWORD_RESET:${user.id}:${Date.now()}`,
      title: `Security Alert: Password Reset for ${user.email}`,
      summary: `An administrator (${actor.email}) reset the account credentials for ${user.name} (${user.email}). If you did not authorize this change, contact Platform Security immediately.`,
      actorUserId: actor.sub,
      actorEmail: actor.email,
      actorName: actor.name,
      audiences: userMembership?.tenantId
        ? ['PLATFORM_ADMIN', 'SCHOOL_ADMIN', 'ACTOR_USER']
        : ['PLATFORM_ADMIN', 'ACTOR_USER'],
      extraRecipients: [
        {
          audience: 'ACTOR_USER',
          email: user.email,
          name: user.name,
          roleLabel: userMembership?.role || 'USER',
        },
      ],
      details: [
        { label: 'Target Account', value: user.email },
        { label: 'Role', value: userMembership?.role || 'PLATFORM_USER' },
        { label: 'Action', value: 'Credential Hash Replaced' },
      ],
      ctaLabel: 'Open Security Settings',
      ctaPath: userMembership?.tenantId ? '/settings/notifications' : '/master-admin/audit',
    });

    return {
      success: true,
      message: `Password hash updated cleanly for ${user.email}.`,
    };
  }

  async listModulesWithTestRuns() {
    await this.ensureCatalogModules();
    const [modules, recentTestRuns] = await Promise.all([
      this.prisma.module.findMany({
        orderBy: { name: 'asc' },
        include: {
          versions: {
            take: 1,
            orderBy: { releasedAt: 'desc' },
          },
          _count: {
            select: { tenantModules: { where: { isEnabled: true } } },
          },
          testRuns: {
            take: 4,
            orderBy: { executedAt: 'desc' },
          },
        },
      }),
      this.prisma.moduleTestRun.findMany({
        take: 40,
        orderBy: { executedAt: 'desc' },
        include: {
          module: { select: { key: true, name: true } },
        },
      }),
    ]);

    return {
      success: true,
      modules: modules.map((m) => ({
        id: m.id,
        key: m.key,
        name: m.name,
        shortCode: m.shortCode,
        category: m.category,
        description: m.description,
        iconName: m.iconName,
        hardwareRequired: m.hardwareRequired,
        isActive: m.isActive,
        version: m.versions?.[0]?.version || 'v2.0.0',
        activeTenantsCount: m._count.tenantModules,
        latestTestRuns: m.testRuns,
      })),
      recentTestRuns: recentTestRuns.map((r) => ({
        id: r.id,
        moduleKey: r.module.key,
        moduleName: r.module.name,
        testSuite: r.testSuite,
        status: r.status,
        durationMs: r.durationMs,
        errorLog: r.errorLog,
        executedBy: r.executedBy,
        executedAt: r.executedAt,
      })),
    };
  }

  async runModuleCheck(actor: JwtPayload, moduleKey: string) {
    await this.ensureCatalogModules();
    const mod = await this.prisma.module.findUnique({
      where: { key: moduleKey.trim().toLowerCase() },
    });
    if (!mod) {
      throw new NotFoundException(`Module "${moduleKey}" not found.`);
    }

    const t0 = Date.now();
    let dbOk = false;
    let dbError: string | null = null;
    try {
      await this.prisma.tenantModule.count({ where: { moduleId: mod.id } });
      dbOk = true;
    } catch (err: unknown) {
      dbError = err instanceof Error ? err.message : 'Database check failed';
    }
    const durationMs = Math.max(1, Date.now() - t0);

    const run = await this.prisma.moduleTestRun.create({
      data: {
        moduleId: mod.id,
        testSuite: 'DATABASE',
        status: dbOk ? 'PASSED' : 'FAILED',
        durationMs,
        errorLog: dbError,
        executedBy: actor.name || actor.email || 'Platform Super Admin',
      },
    });

      await this.prisma.auditLog.create({
      data: {
        tenantId: null,
        action: 'MODULE_CHECK_EXECUTED',
        resource: 'ModuleTestRun',
        details: {
          moduleKey: mod.key,
          status: run.status,
          durationMs,
          actorEmail: actor.email,
        },
      },
    });

    if (!dbOk) {
      void this.notifications?.emit({
        eventKey: 'MODULE_CHECK_FAILED',
        tenantId: null,
        idempotencyKey: `MODULE_CHECK_FAIL:${mod.key}:${run.id}`,
        title: `Module Diagnostic Check Failed: ${mod.name}`,
        summary: `Automated diagnostic check for module "${mod.key}" returned FAILED: ${dbError || 'Unknown DB error'}.`,
        actorUserId: actor.sub,
        actorEmail: actor.email,
        actorName: actor.name,
        audiences: ['PLATFORM_ADMIN'],
        details: [
          { label: 'Module Key', value: mod.key },
          { label: 'Duration', value: `${durationMs} ms` },
          { label: 'Error', value: dbError || 'FAILED' },
        ],
        ctaLabel: 'Inspect Module Health',
        ctaPath: '/master-admin/modules',
      });
    }

    return {
      success: true,
      run,
    };
  }
}

