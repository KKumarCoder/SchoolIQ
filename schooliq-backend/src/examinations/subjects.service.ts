import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { JwtPayload } from '../auth/jwt.util.js';
import {
  assertExaminationsModuleEnabled,
  sanitizePagination,
} from './examination-access.util.js';

@Injectable()
export class SubjectsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(
    tenantId: string,
    query: { page?: string; limit?: string; search?: string; includeInactive?: string }
  ) {
    const db = await this.prisma.forTenant(tenantId);
    await assertExaminationsModuleEnabled(this.prisma, tenantId);
    const { page, limit, skip } = sanitizePagination(query?.page, query?.limit);
    const where: any = { tenantId };
    if (query?.includeInactive !== 'true') {
      where.isActive = true;
    }
    if (query?.search?.trim()) {
      const q = query.search.trim();
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { code: { contains: q, mode: 'insensitive' } },
      ];
    }

    const [total, items] = await Promise.all([
      db.subject.count({ where }),
      db.subject.findMany({
        where,
        orderBy: [{ name: 'asc' }],
        skip,
        take: limit,
      }),
    ]);

    return {
      success: true,
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      subjects: items,
    };
  }

  async create(
    tenantId: string,
    actor: JwtPayload,
    body: { name?: string; code?: string; description?: string }
  ) {
    const db = await this.prisma.forTenant(tenantId);
    await assertExaminationsModuleEnabled(this.prisma, tenantId);
    const name = (body?.name || '').trim();
    const code = (body?.code || '').trim().toUpperCase();
    if (!name) throw new BadRequestException('Subject name is required.');
    if (!code) throw new BadRequestException('Subject code is required.');

    const existing = await db.subject.findFirst({
      where: {
        tenantId,
        OR: [
          { code: { equals: code, mode: 'insensitive' } },
          { name: { equals: name, mode: 'insensitive' } },
        ],
      },
      select: { id: true },
    });
    if (existing) {
      throw new ConflictException(`Subject "${name}" (${code}) already exists for this school.`);
    }

    const subject = await db.subject.create({
      data: {
        tenantId,
        name,
        code,
        description: body?.description?.trim() || null,
      },
    });

    await db.auditLog?.create({
      data: {
        tenantId,
        userId: actor.sub || null,
        action: 'SUBJECT_CREATED',
        resource: 'Subject',
        details: { subjectId: subject.id, name: subject.name, code: subject.code },
      },
    });

    return { success: true, subject };
  }

  async update(
    tenantId: string,
    id: string,
    actor: JwtPayload,
    body: { name?: string; code?: string; description?: string; isActive?: boolean }
  ) {
    const db = await this.prisma.forTenant(tenantId);
    await assertExaminationsModuleEnabled(this.prisma, tenantId);
    const existing = await db.subject.findFirst({
      where: { id, tenantId },
    });
    if (!existing) {
      throw new NotFoundException(`Subject "${id}" not found for this school.`);
    }

    const nextName = body?.name !== undefined ? body.name.trim() : existing.name;
    const nextCode = body?.code !== undefined ? body.code.trim().toUpperCase() : existing.code;
    if (!nextName || !nextCode) {
      throw new BadRequestException('Subject name and code cannot be empty.');
    }

    const conflict = await db.subject.findFirst({
      where: {
        tenantId,
        id: { not: id },
        OR: [
          { code: { equals: nextCode, mode: 'insensitive' } },
          { name: { equals: nextName, mode: 'insensitive' } },
        ],
      },
      select: { id: true },
    });
    if (conflict) {
      throw new ConflictException(`Subject "${nextName}" (${nextCode}) already exists.`);
    }

    const updated = await db.subject.update({
      where: { id },
      data: {
        name: nextName,
        code: nextCode,
        description:
          body?.description !== undefined ? body.description.trim() || null : existing.description,
        isActive: body?.isActive !== undefined ? Boolean(body.isActive) : existing.isActive,
      },
    });

    await db.auditLog?.create({
      data: {
        tenantId,
        userId: actor.sub || null,
        action: 'SUBJECT_UPDATED',
        resource: 'Subject',
        details: { subjectId: updated.id, name: updated.name, code: updated.code },
      },
    });

    return { success: true, subject: updated };
  }
}

