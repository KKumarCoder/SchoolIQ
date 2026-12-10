import { BadRequestException, ForbiddenException } from '@nestjs/common';
import type { PrismaService } from '../prisma/prisma.service.js';

export const EXAM_STAFF_ROLES = ['PRINCIPAL', 'VICE_PRINCIPAL', 'TEACHER'] as const;
export const EXAM_ADMIN_ROLES = ['PRINCIPAL', 'VICE_PRINCIPAL'] as const;
export const EXAM_STUDENT_ROLES = ['STUDENT', 'PARENT'] as const;
export const EXAM_ANY_ROLES = [
  'PRINCIPAL',
  'VICE_PRINCIPAL',
  'TEACHER',
  'STUDENT',
  'PARENT',
] as const;

export function sanitizePagination(pageRaw?: string | number, limitRaw?: string | number) {
  const page = Number(pageRaw ?? 1);
  const limit = Number(limitRaw ?? 20);
  const safePage = Number.isFinite(page) && page >= 1 ? Math.floor(page) : 1;
  const safeLimit =
    Number.isFinite(limit) && limit >= 1 ? Math.min(Math.floor(limit), 100) : 20;
  return {
    page: safePage,
    limit: safeLimit,
    skip: (safePage - 1) * safeLimit,
  };
}

export function assertPositiveNumber(value: unknown, fieldName: string, allowZero = false): number {
  const num = Number(value);
  if (!Number.isFinite(num) || (allowZero ? num < 0 : num <= 0)) {
    throw new BadRequestException(
      `${fieldName} must be a valid ${allowZero ? 'non-negative' : 'positive'} number.`
    );
  }
  return num;
}

/**
 * Enforce Master Admin module allocation kill-switch if an explicit TenantModule record exists.
 */
export async function assertExaminationsModuleEnabled(
  prisma: Pick<PrismaService, 'tenantModule'>,
  tenantId: string
): Promise<void> {
  if (typeof prisma?.tenantModule?.findFirst !== 'function') {
    return;
  }
  const allocation = await prisma.tenantModule.findFirst({
    where: {
      tenantId,
      module: { key: 'examinations' },
    },
    select: { isEnabled: true },
  });

  if (allocation && allocation.isEnabled === false) {
    throw new ForbiddenException(
      'Examination & Learning module is currently disabled for this school.'
    );
  }
}

