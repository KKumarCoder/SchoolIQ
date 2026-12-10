import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { SchoolsService, mapBoardToEnum } from './schools.service.js';
import { PLATFORM_MODULE_CATALOG } from '../common/moduleCatalog.js';
import {
  buildDedicatedSchoolTableName,
  formatQualifiedSchoolTable,
} from '../common/tenantIsolation.js';
import {
  decryptSensitiveValue,
  encryptSensitiveValue,
} from '../common/crypto.util.js';

describe('SchoolsService & Tenant Isolation', () => {
  const origResendKey = process.env.RESEND_API_KEY;
  const origJwtSecret = process.env.JWT_SECRET;
  const origMasterEmail = process.env.MASTER_ADMIN_EMAIL;
  const origFetch = globalThis.fetch;

  beforeEach(() => {
    process.env.JWT_SECRET = 'unit_test_secret_key_for_encryption_2026';
    process.env.MASTER_ADMIN_EMAIL = 'admin@anvayrobo.com';
  });

  afterEach(() => {
    vi.restoreAllMocks();
    globalThis.fetch = origFetch;
    if (origResendKey === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = origResendKey;
    if (origJwtSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = origJwtSecret;
    if (origMasterEmail === undefined) delete process.env.MASTER_ADMIN_EMAIL;
    else process.env.MASTER_ADMIN_EMAIL = origMasterEmail;
  });

  function makePrismaMock() {
    const mockCatalogRows = PLATFORM_MODULE_CATALOG.map((m, idx) => ({
      id: `mod-${idx + 1}`,
      key: m.key,
    }));

    const tx = {
      $executeRaw: vi.fn().mockResolvedValue(1),
      $queryRaw: vi.fn().mockResolvedValue([]),
      module: {
        findMany: vi.fn().mockResolvedValue(mockCatalogRows),
        createMany: vi.fn().mockResolvedValue({ count: 0 }),
      },
      subscriptionPlan: {
        findMany: vi.fn().mockResolvedValue([
          { id: 'plan-ent', code: 'ENTERPRISE', name: 'Enterprise', annualPriceInr: 350000 },
        ]),
        createMany: vi.fn().mockResolvedValue({ count: 4 }),
        findFirst: vi.fn().mockResolvedValue({
          id: 'plan-ent',
          code: 'ENTERPRISE',
          name: 'Enterprise',
          annualPriceInr: 350000,
        }),
      },
      tenantSubscription: {
        create: vi.fn().mockResolvedValue({
          id: 'sub-1',
          contractValue: 280000,
          paymentStatus: 'PENDING',
        }),
      },
      tenantBankAccount: {
        create: vi.fn().mockResolvedValue({ id: 'bank-1' }),
      },
      tenant: {
        create: vi.fn().mockResolvedValue({
          id: 'tenant-1',
          schoolCode: 'GRV-2026',
          name: 'Green Valley Public School',
          affiliationBoard: 'CAMBRIDGE',
          primaryColor: '#0061B0',
          secondaryColor: '#00A98B',
          tagline: 'Empowering Future Innovators',
          subdomain: 'greenvalley',
          dedicatedTableName: 'school_records.school_green_valley_public_school_grv_2026',
        }),
      },
      tenantModule: {
        createMany: vi.fn().mockResolvedValue({ count: 3 }),
        deleteMany: vi.fn().mockResolvedValue({ count: 3 }),
      },
      user: {
        findUnique: vi.fn().mockResolvedValue(null),
        create: vi.fn().mockResolvedValue({
          id: 'user-1',
          email: 'principal@greenvalley.edu.in',
          name: 'Dr. Meera Nair',
        }),
      },
      tenantMembership: {
        create: vi.fn().mockResolvedValue({ id: 'mem-1', role: 'PRINCIPAL' }),
      },
      auditLog: {
        create: vi.fn().mockResolvedValue({ id: 'audit-1' }),
      },
    };

    const prisma = {
      $executeRaw: vi.fn().mockResolvedValue(1),
      module: tx.module,
      subscriptionPlan: tx.subscriptionPlan,
      tenant: {
        findUnique: vi.fn(),
        findFirst: vi.fn().mockResolvedValue(null),
        findMany: vi.fn(),
        update: vi.fn(),
      },
      auditLog: {
        create: vi.fn().mockResolvedValue({ id: 'audit-top-1' }),
      },
      $transaction: vi.fn(async (cb: any) => cb(tx)),
      __tx: tx,
    };

    return prisma;
  }

  it('normalizes board affiliations including Cambridge and State Board correctly', () => {
    expect(mapBoardToEnum('CBSE')).toBe('CBSE');
    expect(mapBoardToEnum('Cambridge')).toBe('CAMBRIDGE');
    expect(mapBoardToEnum('State Board')).toBe('STATE_BOARD');
    expect(mapBoardToEnum('ICSE / ISC')).toBe('ICSE');
    expect(mapBoardToEnum('IB')).toBe('IB');
  });

  it('generates collision-safe, SQL-safe dedicated PostgreSQL table names from school name and code', () => {
    const tbl = buildDedicatedSchoolTableName(
      'St. Xavier International School!!',
      'SXI-2026'
    );
    expect(tbl).toMatch(/^school_[a-z0-9_]{2,56}$/);
    expect(formatQualifiedSchoolTable(tbl)).toBe(`school_records.${tbl}`);
  });

  it('encrypts and decrypts bank details with AES-256-GCM without storing plaintext', () => {
    const enc = encryptSensitiveValue('918273645501');
    expect(enc.startsWith('v1.')).toBe(true);
    expect(enc).not.toContain('918273645501');
    expect(decryptSensitiveValue(enc)).toBe('918273645501');
  });

  it('persists full onboarding data, dedicated table, subscription, encrypted bank vault, and selected modules', async () => {
    const prisma = makePrismaMock();
    prisma.tenant.findUnique.mockResolvedValue(null);
    process.env.RESEND_API_KEY = 're_test_key';
    const fetchSpy = vi.fn();
    globalThis.fetch = fetchSpy as any;

    const service = new SchoolsService(prisma as any);
    const res = await service.create({
      schoolCode: 'grv-2026',
      name: 'Green Valley Public School',
      board: 'Cambridge',
      plan: 'Enterprise',
      contractValueInr: 280000,
      studentCapacity: 1800,
      staffCapacity: 120,
      adminUsername: 'principal@greenvalley.edu.in',
      adminPasswordPreview: 'GreenValley@2026',
      principalName: 'Dr. Meera Nair',
      logoUrl: 'data:image/png;base64,FAKEBASE64', // Must be stripped
      enabledModules: ['admissions', 'finance', 'COMMUNICATION'],
      bankDetails: {
        accountName: 'Green Valley Fee Trust',
        bankName: 'HDFC Bank',
        accountNumber: '50200012349876',
        ifscCode: 'hdfc0001234',
        upiVpa: 'greenvalley@hdfcbank',
      },
      branding: {
        primaryColor: '#112233',
        secondaryColor: '#445566',
        tagline: 'Empowering Future Innovators',
        subdomain: 'GreenValley',
      },
      sendOnboardingEmail: false,
    });

    expect(res.success).toBe(true);
    expect(res.dedicatedTableName).toBe(
      'school_records.school_green_valley_public_school_grv_2026'
    );
    expect(res.tenant.enabledModules).toEqual([
      'admissions',
      'finance',
      'communication',
    ]);
    expect(res.emailDispatch).toEqual({ attempted: false, success: false });
    expect(fetchSpy).not.toHaveBeenCalled();

    // Ensure base64 image was stripped and board normalized
    expect(prisma.__tx.tenant.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          affiliationBoard: 'CAMBRIDGE',
          logoUrl: null,
          studentCapacity: 1800,
          staffCapacity: 120,
          subdomain: 'greenvalley',
        }),
      })
    );

    // Ensure bank details were encrypted before persistence
    const bankCall = prisma.__tx.tenantBankAccount.create.mock.calls[0][0];
    expect(bankCall.data.accountNumberLast4).toBe('9876');
    expect(bankCall.data.accountNumberEncrypted).not.toContain('50200012349876');
    expect(decryptSensitiveValue(bankCall.data.accountNumberEncrypted)).toBe(
      '50200012349876'
    );

    // Ensure subscription row created with PENDING payment status by default
    expect(prisma.__tx.tenantSubscription.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          tenantId: 'tenant-1',
          contractValue: 280000,
          paymentStatus: 'PENDING',
        }),
      })
    );

    expect(prisma.__tx.tenantModule.createMany.mock.calls[0][0].data).toHaveLength(
      3
    );
  });

  it('rejects Super Admin email, invalid codes, short passwords, and duplicate schoolCode/subdomain/adminEmail', async () => {
    const prisma = makePrismaMock();
    const service = new SchoolsService(prisma as any);

    await expect(service.create({ schoolCode: 'X' })).rejects.toThrow(
      BadRequestException
    );

    // Master Admin email blocked from school onboarding
    await expect(
      service.create({
        schoolCode: 'SCH-01',
        name: 'Test School',
        adminUsername: 'admin@anvayrobo.com',
        adminPasswordPreview: 'StrongPass@123',
      })
    ).rejects.toThrow(ForbiddenException);

    // Duplicate schoolCode
    prisma.tenant.findUnique.mockResolvedValueOnce({ id: 'existing-1' });
    await expect(
      service.create({
        schoolCode: 'GRV-2026',
        name: 'Duplicate School',
        adminUsername: 'dup@school.edu',
        adminPasswordPreview: 'Pass@1234',
      })
    ).rejects.toThrow(ConflictException);

    // Duplicate subdomain
    prisma.tenant.findUnique.mockResolvedValueOnce(null);
    prisma.tenant.findFirst.mockResolvedValueOnce({ id: 't2', schoolCode: 'OTHER-01' });
    await expect(
      service.create({
        schoolCode: 'GRV-2027',
        name: 'Another School',
        adminUsername: 'admin@another.edu',
        adminPasswordPreview: 'Pass@1234',
        subdomain: 'taken.schooliq.in',
      })
    ).rejects.toThrow(ConflictException);

    // Existing user email must NOT silently overwrite password
    prisma.tenant.findUnique.mockResolvedValueOnce(null);
    prisma.tenant.findFirst.mockResolvedValueOnce(null);
    prisma.__tx.user.findUnique.mockResolvedValueOnce({
      id: 'u-exist',
      email: 'taken@school.edu',
    });
    await expect(
      service.create({
        schoolCode: 'GRV-2028',
        name: 'Third School',
        adminUsername: 'taken@school.edu',
        adminPasswordPreview: 'Pass@1234',
      })
    ).rejects.toThrow(ConflictException);
  });

  it('dispatches onboarding email via Resend once when sendOnboardingEmail is true', async () => {
    const prisma = makePrismaMock();
    prisma.tenant.findUnique.mockResolvedValue(null);
    process.env.RESEND_API_KEY = 're_test_key';
    const fetchSpy = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ id: 'msg_123' }),
    });
    globalThis.fetch = fetchSpy as any;

    const service = new SchoolsService(prisma as any);
    const res = await service.create({
      schoolCode: 'GRV-2026',
      name: 'Green Valley Public School',
      adminUsername: 'principal@greenvalley.edu.in',
      adminPasswordPreview: 'GreenValley@2026',
      enabledModules: ['admissions'],
      sendOnboardingEmail: true,
    });

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(res.emailDispatch).toEqual({
      attempted: true,
      success: true,
      messageId: 'msg_123',
    });
  });

  it('replaces enabled TenantModules atomically via updateModules and records AuditLog', async () => {
    const prisma = makePrismaMock();
    prisma.tenant.findUnique.mockResolvedValue({
      id: 'tenant-1',
      schoolCode: 'GRV-2026',
      dedicatedTableName: 'school_records.school_green_valley_grv_2026',
    });

    const service = new SchoolsService(prisma as any);
    const res = await service.updateModules('tenant-1', [
      'admissions',
      'library',
      'nonexistent_module',
    ]);

    expect(res).toEqual({
      success: true,
      tenantId: 'tenant-1',
      enabledModules: ['admissions', 'library'],
    });
    expect(prisma.__tx.tenantModule.deleteMany).toHaveBeenCalledWith({
      where: { tenantId: 'tenant-1' },
    });
    expect(prisma.__tx.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          action: 'TENANT_MODULES_UPDATED',
          tenantId: 'tenant-1',
        }),
      })
    );
  });

  it('updates school branding/status in updateSchool and throws NotFoundException for unknown id', async () => {
    const prisma = makePrismaMock();
    const service = new SchoolsService(prisma as any);

    prisma.tenant.findUnique.mockResolvedValueOnce(null);
    await expect(
      service.updateSchool('missing-id', { status: 'ACTIVE' })
    ).rejects.toThrow(NotFoundException);

    prisma.tenant.findUnique.mockResolvedValueOnce({
      id: 'tenant-1',
      schoolCode: 'GRV-2026',
      dedicatedTableName: null,
    });
    prisma.tenant.update.mockResolvedValueOnce({
      id: 'tenant-1',
      schoolCode: 'GRV-2026',
      status: 'SUSPENDED',
      primaryColor: '#0F172A',
      secondaryColor: '#14B8A6',
      tagline: 'Updated Tagline',
      modules: [{ isEnabled: true, module: { key: 'finance' } }],
    });

    const updated = await service.updateSchool('tenant-1', {
      status: 'Suspended',
      primaryColor: '#0F172A',
      secondaryColor: '#14B8A6',
      tagline: 'Updated Tagline',
    });

    expect(updated.success).toBe(true);
    expect(updated.tenant.enabledModules).toEqual(['finance']);
    expect(prisma.auditLog.create).toHaveBeenCalledTimes(1);
  });
});
