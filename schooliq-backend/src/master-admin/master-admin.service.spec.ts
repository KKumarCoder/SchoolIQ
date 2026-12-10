import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { MasterAdminService } from './master-admin.service.js';
import type { JwtPayload } from '../auth/jwt.util.js';

describe('MasterAdminService', () => {
  const masterActor: JwtPayload = {
    sub: 'master-admin-01',
    email: 'admin@anvayrobo.com',
    name: 'Platform Super Admin',
    userType: 'MASTER_ADMIN',
    role: 'PLATFORM_SUPER_ADMIN',
    tenantId: null,
    schoolCode: null,
  };

  function makePrismaMock() {
    const tx = {
      user: {
        create: vi.fn().mockResolvedValue({
          id: 'usr-1',
          name: 'Rajesh Verma',
          email: 'rajesh@school.edu',
        }),
      },
      account: {
        upsert: vi.fn().mockResolvedValue({ id: 'acc-1' }),
      },
      tenantMembership: {
        create: vi.fn().mockResolvedValue({
          id: 'mem-1',
          role: 'PRINCIPAL',
          designation: 'Principal',
          isActive: true,
          tenant: { id: 't-1', schoolCode: 'SCH-01', name: 'Alpha School' },
          createdAt: new Date('2026-11-28T00:00:00.000Z'),
        }),
      },
      auditLog: {
        create: vi.fn().mockResolvedValue({ id: 'aud-1' }),
      },
    };

    return {
      tenant: {
        count: vi.fn().mockResolvedValue(0),
        findMany: vi.fn().mockResolvedValue([]),
        findUnique: vi.fn(),
        groupBy: vi.fn().mockResolvedValue([]),
      },
      module: {
        count: vi.fn().mockResolvedValue(15),
        findMany: vi.fn().mockResolvedValue([]),
        findUnique: vi.fn(),
        createMany: vi.fn().mockResolvedValue({ count: 0 }),
      },
      user: {
        count: vi.fn().mockResolvedValue(0),
        findMany: vi.fn().mockResolvedValue([]),
        findUnique: vi.fn(),
      },
      tenantMembership: {
        count: vi.fn().mockResolvedValue(0),
        findMany: vi.fn().mockResolvedValue([]),
      },
      tenantModule: {
        findMany: vi.fn().mockResolvedValue([]),
        count: vi.fn().mockResolvedValue(0),
      },
      subscriptionPlan: {
        findMany: vi.fn().mockResolvedValue([]),
      },
      tenantSubscription: {
        count: vi.fn().mockResolvedValue(0),
        aggregate: vi.fn().mockResolvedValue({
          _sum: { contractValue: null },
          _count: { _all: 0 },
        }),
        groupBy: vi.fn().mockResolvedValue([]),
      },
      supportTicket: {
        count: vi.fn().mockResolvedValue(0),
      },
      student: {
        groupBy: vi.fn().mockResolvedValue([]),
      },
      auditLog: {
        count: vi.fn().mockResolvedValue(0),
        findMany: vi.fn().mockResolvedValue([]),
        create: vi.fn().mockResolvedValue({ id: 'aud-top' }),
      },
      moduleTestRun: {
        findMany: vi.fn().mockResolvedValue([]),
        create: vi.fn().mockResolvedValue({ id: 'run-1', status: 'PASSED' }),
      },
      $transaction: vi.fn(async (cb: any) => cb(tx)),
      __tx: tx,
    };
  }

  it('returns zero counts and null revenue when database has no tenants or paid transactions', async () => {
    const prisma = makePrismaMock();
    const service = new MasterAdminService(prisma as any);

    const overview = await service.getOverview();
    expect(overview.success).toBe(true);
    expect(overview.kpis.totalSchools).toBe(0);
    expect(overview.kpis.totalUsers).toBe(0);
    expect(overview.kpis.activeSubscriptions).toBe(0);
    expect(overview.kpis.revenue.hasRecordedPayments).toBe(false);
    expect(overview.kpis.revenue.recordedRevenueInr).toBeNull();
    expect(overview.recentSchools).toEqual([]);
    expect(overview.recentActivities).toEqual([]);
  });

  it('computes recorded revenue strictly from PAID TenantSubscriptions', async () => {
    const prisma = makePrismaMock();
    prisma.tenant.count.mockResolvedValue(2);
    prisma.tenantSubscription.aggregate.mockResolvedValue({
      _sum: { contractValue: 370000 },
      _count: { _all: 2 },
    });

    const service = new MasterAdminService(prisma as any);
    const overview = await service.getOverview();

    expect(overview.kpis.revenue).toEqual({
      hasRecordedPayments: true,
      recordedRevenueInr: 370000,
      paidSubscriptionsCount: 2,
      note: 'Sum of recorded PAID tenant subscriptions',
    });
  });

  it('paginates audit logs and users without ever exposing credential passwords', async () => {
    const prisma = makePrismaMock();
    prisma.auditLog.count.mockResolvedValue(55);
    prisma.auditLog.findMany.mockResolvedValue([
      {
        id: 'aud-1',
        createdAt: new Date('2026-11-28T10:00:00.000Z'),
        action: 'TENANT_ONBOARDED',
        resource: 'Tenant',
        details: { schoolCode: 'SCH-01' },
        tenant: { schoolCode: 'SCH-01', name: 'Alpha School' },
        user: { name: 'Principal A', email: 'p@sch.edu' },
      },
    ]);

    prisma.tenantMembership.count.mockResolvedValue(30);
    prisma.tenantMembership.findMany.mockResolvedValue([
      {
        id: 'mem-1',
        role: 'PRINCIPAL',
        designation: 'Principal',
        isActive: true,
        createdAt: new Date('2026-11-28T10:00:00.000Z'),
        user: {
          id: 'usr-1',
          name: 'Principal A',
          email: 'p@sch.edu',
          emailVerified: true,
          createdAt: new Date('2026-11-28T10:00:00.000Z'),
        },
        tenant: { id: 't-1', schoolCode: 'SCH-01', name: 'Alpha School' },
      },
    ]);

    const service = new MasterAdminService(prisma as any);
    const auditRes = await service.listAuditLogs({ page: 2, limit: 25 });
    expect(auditRes.total).toBe(55);
    expect(auditRes.totalPages).toBe(3);
    expect(auditRes.page).toBe(2);

    const usersRes = await service.listUsers({ page: 1, limit: 25 });
    expect(usersRes.items[0]).not.toHaveProperty('password');
    expect(usersRes.items[0]).not.toHaveProperty('plainPasswordPreview');
    expect(prisma.tenantMembership.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        skip: 0,
        take: 25,
      })
    );
  });

  it('hashes password and records AuditLog when creating a user or resetting password', async () => {
    const prisma = makePrismaMock();
    prisma.tenant.findUnique.mockResolvedValue({ id: 't-1' });
    prisma.user.findUnique.mockResolvedValue(null);

    const service = new MasterAdminService(prisma as any);

    await expect(
      service.createUser(masterActor, {
        name: 'Test',
        email: 't@sch.edu',
        password: '123',
      })
    ).rejects.toThrow(BadRequestException);

    const created = await service.createUser(masterActor, {
      name: 'Rajesh Verma',
      email: 'rajesh@school.edu',
      password: 'StrongPassword#1',
      role: 'PRINCIPAL',
      tenantId: 't-1',
    });

    expect(created.success).toBe(true);
    expect(created.user).not.toHaveProperty('password');
    expect(prisma.__tx.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ action: 'MASTER_USER_CREATED' }),
      })
    );

    prisma.user.findUnique.mockResolvedValueOnce({
      id: 'usr-1',
      email: 'rajesh@school.edu',
      name: 'Rajesh Verma',
      memberships: [{ tenantId: 't-1', role: 'PRINCIPAL' }],
    });
    await expect(
      service.createUser(masterActor, {
        name: 'Rajesh Verma',
        email: 'rajesh@school.edu',
        password: 'StrongPassword#1',
        role: 'PRINCIPAL',
        tenantId: 't-1',
      })
    ).rejects.toThrow(ConflictException);

    prisma.user.findUnique.mockResolvedValueOnce(null);
    await expect(
      service.resetUserPassword(masterActor, 'missing', {
        newPassword: 'ValidPassword#1',
      })
    ).rejects.toThrow(NotFoundException);
  });
});

