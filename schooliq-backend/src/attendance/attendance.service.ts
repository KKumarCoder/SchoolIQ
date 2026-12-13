import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { JwtPayload } from '../auth/jwt.util.js';

function parseDateOnly(raw?: string): Date {
  const s = (raw || '').trim();
  if (!s) {
    const now = new Date();
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!match) {
    throw new BadRequestException('Invalid date format. Expected YYYY-MM-DD.');
  }
  return new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
}

@Injectable()
export class AttendanceService {
  constructor(private readonly prisma: PrismaService) {}

  async getClassesAndSections(tenantId: string) {
    const classes = await this.prisma.class.findMany({
      where: { tenantId },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      select: {
        id: true,
        name: true,
        sections: {
          orderBy: { name: 'asc' },
          select: {
            id: true,
            name: true,
            _count: { select: { students: true } },
          },
        },
      },
    });
    return { success: true, classes };
  }

  async getRoster(tenantId: string, sectionId: string, dateStr?: string) {
    const cleanSectionId = (sectionId || '').trim();
    if (!cleanSectionId) {
      throw new BadRequestException('sectionId is required.');
    }

    const section = await this.prisma.section.findFirst({
      where: { id: cleanSectionId, class: { tenantId } },
      select: {
        id: true,
        name: true,
        class: { select: { id: true, name: true } },
      },
    });
    if (!section) {
      throw new NotFoundException('Section not found for this school.');
    }

    const targetDate = parseDateOnly(dateStr);

    const students = await this.prisma.student.findMany({
      where: { tenantId, sectionId: cleanSectionId, status: 'ACTIVE' },
      orderBy: [{ rollNo: 'asc' }, { firstName: 'asc' }],
      select: {
        id: true,
        admissionNo: true,
        rollNo: true,
        firstName: true,
        lastName: true,
        photoUrl: true,
      },
    });

    const studentIds = students.map((s) => s.id);
    const existing = studentIds.length
      ? await this.prisma.dailyAttendance.findMany({
          where: {
            tenantId,
            date: targetDate,
            studentId: { in: studentIds },
          },
          select: {
            studentId: true,
            status: true,
            editReason: true,
            editedBy: true,
            updatedAt: true,
          },
        })
      : [];

    const recordMap = new Map(existing.map((r) => [r.studentId, r]));

    const roster = students.map((s) => {
      const rec = recordMap.get(s.id);
      return {
        studentId: s.id,
        admissionNo: s.admissionNo,
        rollNo: s.rollNo || '',
        fullName: `${s.firstName} ${s.lastName || ''}`.trim(),
        photoUrl: s.photoUrl || null,
        status: rec?.status || null,
        remarks: rec?.editReason || '',
        editedBy: rec?.editedBy || null,
      };
    });

    return {
      success: true,
      date: targetDate.toISOString().slice(0, 10),
      section: {
        id: section.id,
        name: section.name,
        className: section.class.name,
      },
      roster,
    };
  }

  async markBulkAttendance(
    tenantId: string,
    actor: JwtPayload,
    body: {
      sectionId?: string;
      date?: string;
      records?: Array<{ studentId: string; status: string; remarks?: string }>;
    }
  ) {
    const cleanSectionId = (body?.sectionId || '').trim();
    if (!cleanSectionId) {
      throw new BadRequestException('sectionId is required.');
    }
    if (!Array.isArray(body?.records) || body.records.length === 0) {
      throw new BadRequestException('records array is required.');
    }

    const targetDate = parseDateOnly(body?.date);
    const allowedStatuses = new Set([
      'PRESENT',
      'ABSENT',
      'LATE',
      'HALF_DAY',
      'ON_LEAVE',
    ]);

    const editorName = actor.email || 'Staff';

    const ops = body.records.map((rec) => {
      const status = String(rec.status || 'PRESENT').toUpperCase();
      if (!allowedStatuses.has(status)) {
        throw new BadRequestException(`Invalid attendance status: ${rec.status}`);
      }
      return this.prisma.dailyAttendance.upsert({
        where: {
          tenantId_studentId_date: {
            tenantId,
            studentId: rec.studentId,
            date: targetDate,
          },
        },
        update: {
          status: status as any,
          isManuallyEdited: true,
          editedBy: editorName,
          editReason: rec.remarks?.trim() || null,
        },
        create: {
          tenantId,
          studentId: rec.studentId,
          date: targetDate,
          status: status as any,
          isManuallyEdited: true,
          editedBy: editorName,
          editReason: rec.remarks?.trim() || null,
        },
      });
    });

    await this.prisma.$transaction(ops);

    await this.prisma.auditLog?.create({
      data: {
        tenantId,
        userId: actor.sub || null,
        action: 'ATTENDANCE_MARKED',
        resource: 'DailyAttendance',
        details: {
          sectionId: cleanSectionId,
          date: targetDate.toISOString().slice(0, 10),
          count: body.records.length,
        },
      },
    });

    return {
      success: true,
      savedCount: body.records.length,
      date: targetDate.toISOString().slice(0, 10),
    };
  }

  async getSummary(tenantId: string, dateStr?: string) {
    const targetDate = parseDateOnly(dateStr);
    const [totalStudents, records] = await Promise.all([
      this.prisma.student.count({ where: { tenantId, status: 'ACTIVE' } }),
      this.prisma.dailyAttendance.findMany({
        where: { tenantId, date: targetDate },
        select: { status: true },
      }),
    ]);

    let present = 0;
    let absent = 0;
    let late = 0;
    let halfDay = 0;
    let excused = 0;

    for (const r of records) {
      if (r.status === 'PRESENT') present++;
      else if (r.status === 'ABSENT') absent++;
      else if (r.status === 'LATE') late++;
      else if (r.status === 'HALF_DAY') halfDay++;
      else if (r.status === 'ON_LEAVE') excused++;
    }

    const markedTotal = records.length;
    const attendancePercent =
      markedTotal > 0 ? Math.round(((present + late) / markedTotal) * 100) : null;

    return {
      success: true,
      date: targetDate.toISOString().slice(0, 10),
      totalStudents,
      markedTotal,
      present,
      absent,
      late,
      halfDay,
      excused,
      attendancePercent,
    };
  }

  async getStudentHistory(tenantId: string, studentId: string) {
    const records = await this.prisma.dailyAttendance.findMany({
      where: { tenantId, studentId },
      orderBy: { date: 'desc' },
      take: 60,
      select: {
        id: true,
        date: true,
        status: true,
        editReason: true,
        editedBy: true,
      },
    });

    const total = records.length;
    const present = records.filter(
      (r) => r.status === 'PRESENT' || r.status === 'LATE'
    ).length;

    return {
      success: true,
      totalDays: total,
      presentDays: present,
      percentage: total > 0 ? Math.round((present / total) * 100) : null,
      records,
    };
  }
}
