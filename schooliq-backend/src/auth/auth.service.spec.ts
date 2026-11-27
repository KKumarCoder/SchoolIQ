import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import bcrypt from 'bcryptjs';
import { AuthService } from './auth.service.js';
import { verifyToken } from './jwt.util.js';

describe('AuthService', () => {
  const originalEnv = { ...process.env };
  let passwordHash: string;

  const makePrismaMock = () => ({
    user: {
      findUnique: vi.fn(),
    },
    tenantMembership: {
      findFirst: vi.fn(),
    },
    tenant: {
      findFirst: vi.fn(),
    },
  });

  beforeAll(async () => {
    passwordHash = await bcrypt.hash('CorrectPass#2026', 4);
  });

  beforeEach(() => {
    process.env.JWT_SECRET = 'test_secret_at_least_16_chars_long';
    process.env.MASTER_ADMIN_EMAIL = 'superadmin@anvayrobo.com';
    process.env.MASTER_ADMIN_PASSWORD = 'MasterSecret#2026';
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.restoreAllMocks();
  });

  it('rejects empty credentials', async () => {
    const prisma = makePrismaMock();
    const service = new AuthService(prisma as any);

    await expect(
      service.login({ username: '', password: '', schoolCode: 'SCH-01' })
    ).rejects.toThrow(BadRequestException);
  });

  it('authenticates with only email + password when user has a single active school membership', async () => {
    const prisma = makePrismaMock();
    prisma.user.findUnique.mockResolvedValue({
      id: 'u-email-1',
      email: 'principal@schoola.edu',
      name: 'Principal A',
      accounts: [{ providerId: 'credential', password: passwordHash }],
      memberships: [
        {
          role: 'PRINCIPAL',
          isActive: true,
          tenant: {
            id: 'tenant-a',
            schoolCode: 'SCH-A',
            name: 'School A',
            status: 'ACTIVE',
            academicSessions: [{ name: '2026-2027' }],
            modules: [{ module: { key: 'admissions' } }],
          },
        },
      ],
    });
    const service = new AuthService(prisma as any);

    const res = await service.login({
      username: 'principal@schoola.edu',
      password: 'CorrectPass#2026',
      mode: 'SCHOOL',
    });

    expect(res.success).toBe(true);
    expect(res.userType).toBe('SCHOOL_USER');
    expect(res.schoolCode).toBe('SCH-A');
    const decoded = verifyToken(res.token);
    expect(decoded.tenantId).toBe('tenant-a');
  });

  it('rejects email-only login when user belongs to multiple schools without schoolCode', async () => {
    const prisma = makePrismaMock();
    prisma.user.findUnique.mockResolvedValue({
      id: 'u-multi',
      email: 'multi@school.edu',
      name: 'Multi User',
      accounts: [{ providerId: 'credential', password: passwordHash }],
      memberships: [
        {
          role: 'TEACHER',
          isActive: true,
          tenant: { id: 't1', schoolCode: 'SCH-1', name: 'S1', status: 'ACTIVE', academicSessions: [], modules: [] },
        },
        {
          role: 'TEACHER',
          isActive: true,
          tenant: { id: 't2', schoolCode: 'SCH-2', name: 'S2', status: 'ACTIVE', academicSessions: [], modules: [] },
        },
      ],
    });
    const service = new AuthService(prisma as any);

    await expect(
      service.login({
        username: 'multi@school.edu',
        password: 'CorrectPass#2026',
        mode: 'SCHOOL',
      })
    ).rejects.toThrow(ForbiddenException);
  });

  it('blocks Master Admin credentials on school portal login', async () => {
    const prisma = makePrismaMock();
    const service = new AuthService(prisma as any);

    await expect(
      service.login({
        username: 'superadmin@anvayrobo.com',
        password: 'MasterSecret#2026',
        schoolCode: 'SCH-01',
        mode: 'SCHOOL',
      })
    ).rejects.toThrow(ForbiddenException);
  });

  it('authenticates Master Admin only in MASTER_ADMIN mode and rejects invalid password', async () => {
    const prisma = makePrismaMock();
    const service = new AuthService(prisma as any);

    await expect(
      service.login({
        username: 'superadmin@anvayrobo.com',
        password: 'wrong-password',
        mode: 'MASTER_ADMIN',
      })
    ).rejects.toThrow(UnauthorizedException);

    const res = await service.login({
      username: 'superadmin@anvayrobo.com',
      password: 'MasterSecret#2026',
      mode: 'MASTER_ADMIN',
    });

    expect(res.success).toBe(true);
    expect(res.userType).toBe('MASTER_ADMIN');
    const decoded = verifyToken(res.token);
    expect(decoded.role).toBe('PLATFORM_SUPER_ADMIN');
    expect(decoded.tenantId).toBeNull();
  });

  it('never falls back to demo user when user does not exist in DB', async () => {
    const prisma = makePrismaMock();
    prisma.user.findUnique.mockResolvedValue(null);
    const service = new AuthService(prisma as any);

    await expect(
      service.login({
        username: 'unknown@school.edu',
        password: 'any-password',
        schoolCode: 'SCH-01',
      })
    ).rejects.toThrow(UnauthorizedException);
  });

  it('rejects plaintext stored passwords (no plaintext fallback)', async () => {
    const prisma = makePrismaMock();
    prisma.user.findUnique.mockResolvedValue({
      id: 'u1',
      email: 'teacher@school.edu',
      name: 'Teacher One',
      accounts: [{ providerId: 'credential', password: 'CorrectPass#2026' }],
      memberships: [],
    });
    const service = new AuthService(prisma as any);

    await expect(
      service.login({
        username: 'teacher@school.edu',
        password: 'CorrectPass#2026',
        schoolCode: 'SCH-01',
      })
    ).rejects.toThrow(UnauthorizedException);
  });

  it('rejects cross-tenant login when user only belongs to a different schoolCode', async () => {
    const prisma = makePrismaMock();
    prisma.user.findUnique.mockResolvedValue({
      id: 'u1',
      email: 'teacher@schoola.edu',
      name: 'Teacher A',
      accounts: [{ providerId: 'credential', password: passwordHash }],
      memberships: [
        {
          role: 'TEACHER',
          isActive: true,
          tenant: {
            id: 'tenant-a',
            schoolCode: 'SCH-A',
            name: 'School A',
            status: 'ACTIVE',
            academicSessions: [{ name: '2026-2027' }],
            modules: [],
          },
        },
      ],
    });
    const service = new AuthService(prisma as any);

    await expect(
      service.login({
        username: 'teacher@schoola.edu',
        password: 'CorrectPass#2026',
        schoolCode: 'SCH-B',
      })
    ).rejects.toThrow(ForbiddenException);
  });

  it('rejects login when target school tenant is suspended or inactive', async () => {
    const prisma = makePrismaMock();
    prisma.user.findUnique.mockResolvedValue({
      id: 'u1',
      email: 'principal@suspended.edu',
      name: 'Principal',
      accounts: [{ providerId: 'credential', password: passwordHash }],
      memberships: [
        {
          role: 'PRINCIPAL',
          isActive: true,
          tenant: {
            id: 'tenant-susp',
            schoolCode: 'SCH-SUSP',
            name: 'Suspended School',
            status: 'SUSPENDED',
            academicSessions: [],
            modules: [],
          },
        },
      ],
    });
    const service = new AuthService(prisma as any);

    await expect(
      service.login({
        username: 'principal@suspended.edu',
        password: 'CorrectPass#2026',
        schoolCode: 'SCH-SUSP',
      })
    ).rejects.toThrow(ForbiddenException);
  });

  it('returns ServiceUnavailableException when DB query throws (no fake fallback)', async () => {
    const prisma = makePrismaMock();
    prisma.user.findUnique.mockRejectedValue(new Error('DB connection lost'));
    const service = new AuthService(prisma as any);

    await expect(
      service.login({
        username: 'teacher@schoola.edu',
        password: 'CorrectPass#2026',
        schoolCode: 'SCH-A',
      })
    ).rejects.toThrow(ServiceUnavailableException);
  });

  it('authenticates matching tenant membership and returns scoped JWT + modules', async () => {
    const prisma = makePrismaMock();
    prisma.user.findUnique.mockResolvedValue({
      id: 'u-teacher-1',
      email: 'teacher@schoola.edu',
      name: 'Ms. Priya',
      accounts: [{ providerId: 'credential', password: passwordHash }],
      memberships: [
        {
          role: 'TEACHER',
          designation: 'Senior Mathematics Teacher',
          isActive: true,
          tenant: {
            id: 'tenant-a',
            schoolCode: 'SCH-A',
            name: 'School A',
            logoUrl: null,
            crestUrl: null,
            primaryColor: '#051336',
            secondaryColor: '#00BFA6',
            affiliationBoard: 'CBSE',
            city: 'Noida',
            state: 'UP',
            status: 'ACTIVE',
            academicSessions: [{ name: '2026-2027' }],
            modules: [{ module: { key: 'academics' } }, { module: { key: 'attendance' } }],
          },
        },
      ],
    });
    const service = new AuthService(prisma as any);

    const res = await service.login({
      username: 'teacher@schoola.edu',
      password: 'CorrectPass#2026',
      schoolCode: 'sch-a',
    });

    expect(res.success).toBe(true);
    expect(res.userType).toBe('SCHOOL_USER');
    expect(res.user.role).toBe('TEACHER');
    expect(res.tenant?.enabledModules).toEqual(['academics', 'attendance']);

    const decoded = verifyToken(res.token);
    expect(decoded.sub).toBe('u-teacher-1');
    expect(decoded.tenantId).toBe('tenant-a');
    expect(decoded.schoolCode).toBe('SCH-A');
    expect(decoded.role).toBe('TEACHER');
  });

  it('getMe rejects deactivated membership and returns live DB role for active membership', async () => {
    const prisma = makePrismaMock();
    const service = new AuthService(prisma as any);

    prisma.tenantMembership.findFirst.mockResolvedValueOnce(null);
    await expect(
      service.getMe({
        sub: 'u1',
        email: 'teacher@schoola.edu',
        name: 'Teacher',
        userType: 'SCHOOL_USER',
        role: 'TEACHER',
        tenantId: 'tenant-a',
        schoolCode: 'SCH-A',
      })
    ).rejects.toThrow(UnauthorizedException);

    prisma.tenantMembership.findFirst.mockResolvedValueOnce({
      role: 'VICE_PRINCIPAL',
      designation: 'Vice Principal',
      user: { id: 'u1', name: 'Teacher', email: 'teacher@schoola.edu', image: null },
      tenant: {
        id: 'tenant-a',
        schoolCode: 'SCH-A',
        name: 'School A',
        logoUrl: null,
        crestUrl: null,
        primaryColor: '#051336',
        secondaryColor: '#00BFA6',
        affiliationBoard: 'CBSE',
        city: 'Noida',
        state: 'UP',
        status: 'ACTIVE',
        academicSessions: [{ name: '2026-2027' }],
        modules: [{ module: { key: 'academics' } }],
      },
    });

    const me = await service.getMe({
      sub: 'u1',
      email: 'teacher@schoola.edu',
      name: 'Teacher',
      userType: 'SCHOOL_USER',
      role: 'TEACHER',
      tenantId: 'tenant-a',
      schoolCode: 'SCH-A',
    });

    expect(me.user.role).toBe('VICE_PRINCIPAL');
    expect(me.tenant?.schoolCode).toBe('SCH-A');
  });

  it('getTenantBranding returns minimal public branding and rejects unknown codes', async () => {
    const prisma = makePrismaMock();
    const service = new AuthService(prisma as any);

    prisma.tenant.findFirst.mockResolvedValueOnce(null);
    await expect(service.getTenantBranding('UNKNOWN')).rejects.toThrow(NotFoundException);

    prisma.tenant.findFirst.mockResolvedValueOnce({
      id: 'tenant-a',
      schoolCode: 'SCH-A',
      name: 'School A',
      logoUrl: 'https://cdn.example.com/logo.png',
      crestUrl: null,
      primaryColor: '#051336',
      secondaryColor: '#00BFA6',
      affiliationBoard: 'CBSE',
      city: 'Noida',
      state: 'UP',
      academicSessions: [{ name: '2026-2027' }],
    });

    const branding = await service.getTenantBranding('sch-a');
    expect(branding.tenant.schoolCode).toBe('SCH-A');
    expect((branding.tenant as any).memberships).toBeUndefined();
  });
});

