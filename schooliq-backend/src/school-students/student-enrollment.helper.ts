import { createHash, randomBytes } from 'node:crypto';
import type { Prisma } from '@prisma/client';

export function parseNumericGrade(className: string): number {
  const clean = (className || '').trim().toLowerCase();
  if (clean.includes('nursery') || clean.includes('play') || clean.includes('pre')) return 0;
  if (clean.includes('lkg') || clean.includes('kg1') || clean.includes('jr')) return -2;
  if (clean.includes('ukg') || clean.includes('kg2') || clean.includes('sr') || clean === 'kg') {
    return -1;
  }
  const numMatch = clean.match(/\d+/);
  return numMatch ? Number(numMatch[0]) : 1;
}

export function splitFullName(fullName: string): { firstName: string; lastName: string } {
  const parts = (fullName || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: 'Student', lastName: '-' };
  if (parts.length === 1) return { firstName: parts[0], lastName: '-' };
  return {
    firstName: parts.slice(0, -1).join(' '),
    lastName: parts[parts.length - 1],
  };
}

export function sanitizeMediaUrl(url?: string | null): string | null {
  const clean = (url || '').trim();
  if (!clean || clean.startsWith('data:')) return null;
  return clean;
}

export async function resolveOrCreateBranchAndSession(
  tx: Prisma.TransactionClient,
  tenantId: string,
  options?: { branchName?: string; academicSessionId?: string; sessionName?: string }
) {
  let branch = options?.branchName
    ? await tx.branch.findFirst({
        where: { tenantId, name: { equals: options.branchName.trim(), mode: 'insensitive' } },
      })
    : null;

  if (!branch) {
    branch = await tx.branch.findFirst({ where: { tenantId, isMain: true } });
  }
  if (!branch) {
    branch = await tx.branch.findFirst({ where: { tenantId } });
  }
  if (!branch) {
    branch = await tx.branch.create({
      data: {
        tenantId,
        name: options?.branchName?.trim() || 'Main Campus',
        code: 'MAIN',
        isMain: true,
      },
    });
  }

  let session = options?.academicSessionId
    ? await tx.academicSession.findFirst({
        where: { id: options.academicSessionId, tenantId },
      })
    : options?.sessionName?.trim()
      ? await tx.academicSession.findFirst({
          where: {
            tenantId,
            name: { equals: options.sessionName.trim(), mode: 'insensitive' },
          },
        })
      : await tx.academicSession.findFirst({
          where: { tenantId, isCurrent: true },
        });

  if (!session && !options?.sessionName?.trim()) {
    session = await tx.academicSession.findFirst({
      where: { tenantId },
      orderBy: { startDate: 'desc' },
    });
  }

  if (!session) {
    const fallbackYear = new Date().getUTCFullYear();
    const customName = options?.sessionName?.trim() || `${fallbackYear}-${fallbackYear + 1}`;
    const startYearMatch = customName.match(/\d{4}/);
    const startYear = startYearMatch ? Number(startYearMatch[0]) : fallbackYear;
    session = await tx.academicSession.create({
      data: {
        tenantId,
        name: customName,
        startDate: new Date(Date.UTC(startYear, 3, 1)),
        endDate: new Date(Date.UTC(startYear + 1, 2, 31, 23, 59, 59, 999)),
        isCurrent: true,
      },
    });
  }

  return { branch, session };
}

export async function resolveOrCreateClassAndSection(
  tx: Prisma.TransactionClient,
  tenantId: string,
  branchId: string,
  academicSessionId: string,
  classNameInput: string,
  sectionNameInput?: string,
  streamInput?: string | null
) {
  const cleanClass = classNameInput.trim() || 'Class 1';
  const cleanSection = (sectionNameInput || 'A').trim() || 'A';

  let classRow = await tx.class.findFirst({
    where: {
      tenantId,
      branchId,
      academicSessionId,
      name: { equals: cleanClass, mode: 'insensitive' },
    },
  });

  if (!classRow) {
    classRow = await tx.class.create({
      data: {
        tenantId,
        branchId,
        academicSessionId,
        name: cleanClass,
        numericGrade: parseNumericGrade(cleanClass),
        stream: streamInput?.trim() || null,
      },
    });
  }

  let sectionRow = await tx.section.findFirst({
    where: {
      tenantId,
      classId: classRow.id,
      name: { equals: cleanSection, mode: 'insensitive' },
    },
  });

  if (!sectionRow) {
    sectionRow = await tx.section.create({
      data: {
        tenantId,
        classId: classRow.id,
        name: cleanSection,
        capacity: 40,
      },
    });
  }

  return { classRow, sectionRow };
}

export async function generateCollisionFreeAdmissionNo(
  tx: Prisma.TransactionClient,
  tenantId: string,
  preferredAdmissionNo?: string
): Promise<string> {
  const trimmedPreferred = preferredAdmissionNo?.trim();
  if (trimmedPreferred) {
    const existing = await tx.student.findUnique({
      where: { tenantId_admissionNo: { tenantId, admissionNo: trimmedPreferred } },
      select: { id: true },
    });
    if (!existing) {
      return trimmedPreferred;
    }
  }

  const studentCount = await tx.student.count({ where: { tenantId } });
  const year = new Date().getUTCFullYear();
  let seq = studentCount + 1;
  let admissionNo = `ADM-${year}-${String(seq).padStart(4, '0')}`;
  while (
    await tx.student.findUnique({
      where: { tenantId_admissionNo: { tenantId, admissionNo } },
      select: { id: true },
    })
  ) {
    seq += 1;
    admissionNo = `ADM-${year}-${String(seq).padStart(4, '0')}`;
  }
  return admissionNo;
}

export function buildStudentQrTokenHash(tenantId: string, admissionNo: string): string {
  const rawQrSecret = randomBytes(32).toString('hex');
  return createHash('sha256')
    .update(`${tenantId}:${admissionNo}:${rawQrSecret}`)
    .digest('hex');
}

