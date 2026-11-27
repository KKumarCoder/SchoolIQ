import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { SchoolUsersService } from './school-users.service.js';
import type { JwtPayload } from '../auth/jwt.util.js';

describe('SchoolUsersService', () => {
  const principalActor: JwtPayload = {
    sub: 'principal-1',
    email: 'principal@scha.edu',
    name: 'Principal A',
    userType: 'SCHOOL_USER',
    role: 'PRINCIPAL',
    tenantId: 'tenant-a',
    schoolCode: 'SCH-A',
  };

  const vicePrincipalActor: JwtPayload = {
    ...principalActor,
    sub: 'vp-1',
    role: 'VICE_PRINCIPAL',
  };

  const makePrismaMock = () => ({
    tenantMembership: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
    auditLog: {
      create: vi.fn(),
    },
    $transaction: vi.fn(),
  });

  it('blocks privilege escalation to PLATFORM_SUPER_ADMIN on user creation', async () => {
    const prisma = makePrismaMock();
    const service = new SchoolUsersService(prisma as any);

    await expect(
      service.createForTenant('tenant-a', principalActor, {
        name: 'Attacker',
        email: 'attacker@scha.edu',
        password: 'StrongPassword#1',
        role: 'PLATFORM_SUPER_ADMIN',
      })
    ).rejects.toThrow(ForbiddenException);
  });

  it('prevents VICE_PRINCIPAL from creating or promoting to PRINCIPAL', async () => {
    const prisma = makePrismaMock();
    const service = new SchoolUsersService(prisma as any);

    await expect(
      service.createForTenant('tenant-a', vicePrincipalActor, {
        name: 'New Principal',
        email: 'np@scha.edu',
        password: 'StrongPassword#1',
        role: 'PRINCIPAL',
      })
    ).rejects.toThrow(ForbiddenException);

    prisma.tenantMembership.findFirst.mockResolvedValue({
      id: 'mem-1',
      userId: 'teacher-1',
      tenantId: 'tenant-a',
      role: 'TEACHER',
    });

    await expect(
      service.updateMembership('tenant-a', vicePrincipalActor, 'mem-1', {
        role: 'PRINCIPAL',
      })
    ).rejects.toThrow(ForbiddenException);
  });

  it('rejects cross-tenant membership updates when membershipId belongs to another school', async () => {
    const prisma = makePrismaMock();
    prisma.tenantMembership.findFirst.mockResolvedValue(null);
    const service = new SchoolUsersService(prisma as any);

    await expect(
      service.updateMembership('tenant-a', principalActor, 'mem-from-tenant-b', {
        role: 'TEACHER',
      })
    ).rejects.toThrow(NotFoundException);

    expect(prisma.tenantMembership.findFirst).toHaveBeenCalledWith({
      where: {
        id: 'mem-from-tenant-b',
        tenantId: 'tenant-a',
      },
    });
  });

  it('enforces minimum 8-char password for new school users', async () => {
    const prisma = makePrismaMock();
    prisma.user.findUnique.mockResolvedValue(null);
    const service = new SchoolUsersService(prisma as any);

    await expect(
      service.createForTenant('tenant-a', principalActor, {
        name: 'Teacher One',
        email: 't1@scha.edu',
        password: 'short',
        role: 'TEACHER',
      })
    ).rejects.toThrow(BadRequestException);
  });

  it('prevents a user from deactivating their own active membership', async () => {
    const prisma = makePrismaMock();
    prisma.tenantMembership.findFirst.mockResolvedValue({
      id: 'mem-self',
      userId: 'principal-1',
      tenantId: 'tenant-a',
      role: 'PRINCIPAL',
    });
    const service = new SchoolUsersService(prisma as any);

    await expect(
      service.updateMembership('tenant-a', principalActor, 'mem-self', {
        isActive: false,
      })
    ).rejects.toThrow(BadRequestException);
  });
});

