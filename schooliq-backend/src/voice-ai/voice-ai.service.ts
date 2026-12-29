import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { JwtPayload } from '../auth/jwt.util.js';
import { resolveSchoolTenantId } from '../auth/tenant-context.util.js';

export interface VoiceActionPayload {
  type: 'MARK_ATTENDANCE';
  studentId: string;
  studentName: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE';
  dateIso: string;
}

export interface VoiceCommandResponse {
  success: boolean;
  reply: string;
  speakText: string;
  navigateTo?: string;
  data?: unknown;
  pendingAction?: {
    label: string;
    description: string;
    payload: VoiceActionPayload;
  };
}

@Injectable()
export class VoiceAiService {
  constructor(private readonly prisma: PrismaService) {}

  private isMasterAdmin(user: JwtPayload): boolean {
    return (
      user?.role === 'PLATFORM_SUPER_ADMIN' ||
      user?.userType === 'MASTER_ADMIN'
    );
  }

  async getStatus(user: JwtPayload) {
    if (this.isMasterAdmin(user)) {
      return {
        enabled: true,
        assistantName: 'Anvay AI',
        scope: 'MASTER_ADMIN',
        schoolName: 'AnvayRobo Master Console',
        role: user.role,
        greeting:
          'Namaste! Main Anvay AI hoon, aapka SchoolIQ Master Admin voice assistant. Aaj main aapki kya madad kar sakta hoon?',
      };
    }

    const tenantId = resolveSchoolTenantId(user);
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
      select: {
        name: true,
        modules: {
          where: { isEnabled: true },
          select: { module: { select: { key: true } } },
        },
      },
    });

    const enabledKeys = new Set(
      (tenant?.modules || []).map((m) => String(m.module?.key || '').toLowerCase())
    );
    const isAllowed =
      enabledKeys.has('ai-voice') ||
      enabledKeys.has('ai_voice') ||
      enabledKeys.has('ai-intelligence') ||
      enabledKeys.has('voice-ai') ||
      user.role === 'PRINCIPAL';

    const schoolName = tenant?.name || 'your school';
    return {
      enabled: isAllowed,
      assistantName: 'Anvay AI',
      scope: 'SCHOOL',
      schoolName,
      role: user.role,
      greeting: `Namaste! Main Anvay AI hoon, ${schoolName} ka voice assistant. Aap student details, attendance, gate pass ya live bus ke baare mein pooch sakte hain.`,
    };
  }

  private matchNavigation(lower: string, isMaster: boolean): { path: string; label: string } | null {
    if (isMaster) {
      if (lower.includes('school') && (lower.includes('open') || lower.includes('khol') || lower.includes('dikha'))) {
        return { path: '/master-admin/schools', label: 'Schools Management' };
      }
      if (lower.includes('module')) {
        return { path: '/master-admin/modules', label: 'Modules Control' };
      }
      if (lower.includes('analytic') || lower.includes('report')) {
        return { path: '/master-admin/analytics', label: 'Platform Analytics' };
      }
      if (lower.includes('ticket') || lower.includes('support')) {
        return { path: '/master-admin/tickets', label: 'Support Tickets' };
      }
      if (lower.includes('audit') || lower.includes('security')) {
        return { path: '/master-admin/audit', label: 'Audit Logs' };
      }
      if (lower.includes('dashboard') || lower.includes('home')) {
        return { path: '/master-admin', label: 'Master Admin Dashboard' };
      }
      return null;
    }

    if (lower.includes('live') && lower.includes('bus') || (lower.includes('track') && lower.includes('bus'))) {
      return { path: '/transport/live-tracking', label: 'Live Bus Tracking' };
    }
    if (lower.includes('gps') || lower.includes('imei')) {
      return { path: '/transport/devices', label: 'GPS Devices (IMEI)' };
    }
    if (lower.includes('trip')) {
      return { path: '/transport/trips', label: 'Trip Management' };
    }
    if (lower.includes('gate') && lower.includes('pass')) {
      return { path: '/gatepass', label: 'Gate Pass Dashboard' };
    }
    if (lower.includes('fee')) {
      return { path: '/fees', label: 'Fees & Finance' };
    }
    if (lower.includes('admission') || lower.includes('enquir')) {
      return { path: '/admissions/enquiries', label: 'Admission Enquiries' };
    }
    if (lower.includes('setting') || lower.includes('database')) {
      return { path: '/settings/school-profile', label: 'School Settings' };
    }
    if (lower.includes('dashboard') || lower.includes('home')) {
      return { path: '/', label: 'School Dashboard' };
    }
    return null;
  }

  async processCommand(user: JwtPayload, rawText: string): Promise<VoiceCommandResponse> {
    const text = String(rawText || '').trim();
    if (!text) {
      throw new BadRequestException('Please speak or type a command.');
    }

    const status = await this.getStatus(user);
    if (!status.enabled) {
      throw new ForbiddenException(
        'Anvay AI Voice module is not enabled for your school. Please contact Master Admin.'
      );
    }

    const lower = text.toLowerCase();
    const isMaster = this.isMasterAdmin(user);

    // 1. Direct Navigation Intent
    const nav = this.matchNavigation(lower, isMaster);
    if (
      nav &&
      (lower.includes('open') ||
        lower.includes('khol') ||
        lower.includes('go to') ||
        lower.includes('jao') ||
        lower.includes('dikha'))
    ) {
      const msg = `Opening ${nav.label} for you.`;
      return {
        success: true,
        reply: msg,
        speakText: msg,
        navigateTo: nav.path,
      };
    }

    // 2. MASTER ADMIN Voice Commands (Platform DB)
    if (isMaster) {
      if (lower.includes('total') && lower.includes('school') || lower.includes('kitne school')) {
        const [totalSchools, activeSchools] = await Promise.all([
          this.prisma.tenant.count(),
          this.prisma.tenant.count({ where: { status: 'ACTIVE' } }),
        ]);
        const msg = `Platform par total ${totalSchools} schools registered hain, jinmein se ${activeSchools} active hain.`;
        return {
          success: true,
          reply: msg,
          speakText: msg,
          data: { totalSchools, activeSchools },
        };
      }

      if (lower.includes('school') && (lower.includes('list') || lower.includes('naam') || lower.includes('kaun'))) {
        const schools = await this.prisma.tenant.findMany({
          take: 10,
          orderBy: { createdAt: 'desc' },
          select: { name: true, schoolCode: true, status: true },
        });
        const names = schools.map((s) => `${s.name} (${s.schoolCode})`).join(', ');
        const msg = schools.length
          ? `Connected schools: ${names}.`
          : 'Abhi koi school registered nahi hai.';
        return {
          success: true,
          reply: msg,
          speakText: msg,
          data: { schools },
        };
      }

      if (lower.includes('module')) {
        const modulesCount = await this.prisma.module.count();
        const msg = `Master Admin mein total ${modulesCount} modules configured hain. Aap kisi bhi school ke liye module enable ya disable kar sakte hain.`;
        return {
          success: true,
          reply: msg,
          speakText: msg,
          data: { modulesCount },
        };
      }

      const fallback = `Maine suna: "${text}". Aap pooch sakte hain: "Kitne schools hain", "Schools list dikhao", "Modules open karo", ya "Analytics dikhao".`;
      return { success: true, reply: fallback, speakText: fallback };
    }

    // 3. SCHOOL TENANT Voice Commands (Dedicated Neon DB via forTenant)
    const tenantId = resolveSchoolTenantId(user);
    const db = await this.prisma.forTenant(tenantId);

    // 3a. Mark Attendance (Confirmation-first safe action)
    if (
      lower.includes('attendance') &&
      (lower.includes('mark') || lower.includes('laga') || lower.includes('present') || lower.includes('absent'))
    ) {
      const targetStatus: 'PRESENT' | 'ABSENT' | 'LATE' = lower.includes('absent')
        ? 'ABSENT'
        : lower.includes('late')
          ? 'LATE'
          : 'PRESENT';

      // Extract potential student name (strip common command words)
      const cleaned = text
        .replace(/\b(mark|attendance|present|absent|late|ka|ki|ke|ko|aaj|today|lagao|laga|do|kar|karo|student|class|roll|no|number)\b/gi, ' ')
        .replace(/\d+(st|nd|rd|th)?/gi, ' ')
        .replace(/[^a-zA-Z\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

      if (cleaned.length >= 2) {
        const firstToken = cleaned.split(' ')[0];
        const student = await db.student.findFirst({
          where: {
            tenantId,
            OR: [
              { firstName: { contains: firstToken, mode: 'insensitive' } },
              { lastName: { contains: firstToken, mode: 'insensitive' } },
            ],
          },
          select: {
            id: true,
            firstName: true,
            lastName: true,
            admissionNo: true,
            section: { select: { name: true, class: { select: { name: true } } } },
          },
        });

        if (student) {
          const fullName = `${student.firstName || ''} ${student.lastName || ''}`.trim();
          const clsLabel = [student.section?.class?.name, student.section?.name].filter(Boolean).join('-');
          const todayIso = new Date().toISOString().slice(0, 10);
          const msg = `Mujhe ${fullName} (${clsLabel || 'N/A'}, Adm: ${student.admissionNo}) mil gaya. Kya main aaj ki attendance ${targetStatus} mark kar doon?`;
          return {
            success: true,
            reply: msg,
            speakText: msg,
            pendingAction: {
              label: `Confirm: Mark ${targetStatus}`,
              description: `${fullName} • ${clsLabel || 'Student'} • ${todayIso}`,
              payload: {
                type: 'MARK_ATTENDANCE',
                studentId: student.id,
                studentName: fullName,
                status: targetStatus,
                dateIso: todayIso,
              },
            },
          };
        }
      }

      const notFoundMsg = 'Student ka naam clearly samajh nahi aaya. Kripya boliye: "Amit Kumar attendance mark present".';
      return { success: true, reply: notFoundMsg, speakText: notFoundMsg };
    }

    // 3b. Total Students Count
    if ((lower.includes('total') || lower.includes('kitne')) && lower.includes('student')) {
      const count = await db.student.count({ where: { tenantId, recordType: 'REGULAR' } });
      const msg = `Aapke school mein total ${count} regular students enrolled hain.`;
      return { success: true, reply: msg, speakText: msg, data: { count } };
    }

    // 3c. Today's Attendance Summary
    if (lower.includes('attendance')) {
      const istNow = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
      const istToday = new Date(Date.UTC(istNow.getUTCFullYear(), istNow.getUTCMonth(), istNow.getUTCDate()));
      const rows = await db.dailyAttendance.groupBy({
        by: ['status'],
        where: { tenantId, date: istToday },
        _count: true,
      });
      const summary = rows.reduce<Record<string, number>>((acc, r) => {
        acc[r.status] = r._count;
        return acc;
      }, {});
      const present = summary['PRESENT'] || 0;
      const absent = summary['ABSENT'] || 0;
      const msg = `Aaj ki attendance: ${present} students Present aur ${absent} Absent hain.`;
      return { success: true, reply: msg, speakText: msg, data: summary };
    }

    // 3d. Gate Pass Count
    if (lower.includes('gate') && lower.includes('pass')) {
      const total = await db.gatePass.count({ where: { tenantId } });
      const msg = `Total ${total} gate passes generated hain.`;
      return { success: true, reply: msg, speakText: msg, data: { total } };
    }

    // 3e. Live Bus / Transport Count
    if (lower.includes('bus') || lower.includes('transport') || lower.includes('vehicle')) {
      const [vehicles, activeTrips] = await Promise.all([
        db.transportVehicle.count({ where: { tenantId, isActive: true } }).catch(() => 0),
        db.transportTrip.count({ where: { tenantId, status: 'IN_PROGRESS' } }).catch(() => 0),
      ]);
      const msg = `Aapke fleet mein ${vehicles} vehicles hain aur abhi ${activeTrips} active bus trips chal rahi hain.`;
      return { success: true, reply: msg, speakText: msg, data: { vehicles, activeTrips } };
    }

    // 3f. Generic student search if user mentions a name / roll no
    const searchToken = text
      .replace(/\b(find|search|student|details|batao|dikhao|ka|ki|ke|about|info)\b/gi, '')
      .trim();
    if (searchToken.length >= 2) {
      const found = await db.student.findFirst({
        where: {
          tenantId,
          OR: [
            { admissionNo: { equals: searchToken, mode: 'insensitive' } },
            { firstName: { contains: searchToken, mode: 'insensitive' } },
          ],
        },
        select: {
          firstName: true,
          lastName: true,
          admissionNo: true,
          section: { select: { name: true, class: { select: { name: true } } } },
        },
      });
      if (found) {
        const name = `${found.firstName || ''} ${found.lastName || ''}`.trim();
        const cls = [found.section?.class?.name, found.section?.name].filter(Boolean).join('-');
        const msg = `${name} (Class ${cls || 'N/A'}, Adm No: ${found.admissionNo}) record mil gaya hai.`;
        return { success: true, reply: msg, speakText: msg, data: found };
      }
    }

    const fallback = `Maine suna: "${text}". Aap pooch sakte hain: "Kitne students hain", "Aaj ki attendance batao", "Gate pass count", "Live bus tracking kholo", ya "Amit attendance mark present".`;
    return { success: true, reply: fallback, speakText: fallback };
  }

  async executeConfirmedAction(user: JwtPayload, payload: VoiceActionPayload) {
    if (!payload || payload.type !== 'MARK_ATTENDANCE') {
      throw new BadRequestException('Unsupported voice action.');
    }

    const tenantId = resolveSchoolTenantId(user);
    const db = await this.prisma.forTenant(tenantId);

    const student = await db.student.findFirst({
      where: { id: payload.studentId, tenantId },
      select: { id: true, firstName: true, lastName: true },
    });
    if (!student) {
      throw new BadRequestException('Student not found in your school database.');
    }

    const dateObj = new Date(`${payload.dateIso}T00:00:00.000Z`);
    const existing = await db.dailyAttendance.findFirst({
      where: { tenantId, studentId: student.id, date: dateObj },
      select: { id: true },
    });

    if (existing) {
      await db.dailyAttendance.update({
        where: { id: existing.id },
        data: { status: payload.status as any },
      });
    } else {
      await db.dailyAttendance.create({
        data: {
          tenantId,
          studentId: student.id,
          date: dateObj,
          status: payload.status as any,
          source: 'MANUAL',
        },
      });
    }

    const fullName = `${student.firstName || ''} ${student.lastName || ''}`.trim();
    const msg = `Done! ${fullName} ki aaj ki attendance ${payload.status} mark ho gayi hai.`;
    return { success: true, reply: msg, speakText: msg };
  }
}
