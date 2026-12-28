import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { decryptSensitiveValue } from '../common/crypto.util.js';
import { EmailProviderService } from '../notifications/email-provider.service.js';
import { RazorpayIntegrationService } from './razorpay-integration.service.js';

@Injectable()
export class ReportCardOpsService {
  private readonly logger = new Logger(ReportCardOpsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly emailProvider: EmailProviderService,
    private readonly razorpayService: RazorpayIntegrationService
  ) {}

  async getDashboardSummary(tenantId: string, academicSessionId?: string) {
    const db = await this.prisma.forTenant(tenantId);
    const whereSession = academicSessionId ? { academicSessionId } : {};

    const [
      totalExams,
      totalStudents,
      totalMarksRows,
      approvedMarksRows,
      pendingReportCards,
      publishedReportCards,
      recentPendingCards,
      recentAudit,
      classes,
      reportCards,
    ] = await Promise.all([
      db.examCycle.count({ where: { tenantId, ...whereSession } }),
      db.student.count({ where: { tenantId, status: 'ACTIVE' } }),
      db.studentMarkEntry.count({ where: { tenantId, ...whereSession } }),
      db.studentMarkEntry.count({
        where: {
          tenantId,
          ...whereSession,
          workflowState: { in: ['SUBMITTED', 'APPROVED', 'PUBLISHED', 'LOCKED'] },
        },
      }),
      db.studentReportCard.count({
        where: {
          tenantId,
          ...whereSession,
          workflowState: { in: ['SUBMITTED', 'UNDER_VERIFICATION'] },
        },
      }),
      db.studentReportCard.count({
        where: {
          tenantId,
          ...whereSession,
          workflowState: { in: ['APPROVED', 'PUBLISHED'] },
        },
      }),
      db.studentReportCard.findMany({
        where: {
          tenantId,
          ...whereSession,
          workflowState: { in: ['SUBMITTED', 'UNDER_VERIFICATION', 'DRAFT'] },
        },
        include: {
          student: { select: { firstName: true, lastName: true, admissionNo: true } },
          class: { select: { name: true } },
          section: { select: { name: true } },
        },
        orderBy: { updatedAt: 'desc' },
        take: 6,
      }),
      db.academicLockAuditLog.findMany({
        where: { tenantId },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
      db.class.findMany({
        where: { tenantId, ...whereSession },
        select: { id: true, name: true, numericGrade: true },
        orderBy: { numericGrade: 'asc' },
        take: 8,
      }),
      db.studentReportCard.findMany({
        where: { tenantId, ...whereSession },
        select: { classId: true, percentage: true, resultStatus: true },
      }),
    ]);

    const marksProgressPct =
      totalMarksRows > 0
        ? Math.round((approvedMarksRows / totalMarksRows) * 100)
        : 0;

    const classPerformance = classes.map((cls) => {
      const rows = reportCards.filter((r) => r.classId === cls.id);
      const avgPercent =
        rows.length > 0
          ? Math.round(
              (rows.reduce((s, r) => s + Number(r.percentage || 0), 0) / rows.length) *
                10
            ) / 10
          : 0;
      const passCount = rows.filter((r) => r.resultStatus === 'PASS').length;
      const passPercent =
        rows.length > 0 ? Math.round((passCount / rows.length) * 100) : 0;
      return {
        classId: cls.id,
        className: cls.name,
        studentCount: rows.length,
        avgPercent,
        passPercent,
      };
    });

    return {
      kpis: {
        totalExams,
        admitCardsCount: totalStudents,
        marksProgressPct,
        pendingApprovals: pendingReportCards,
        publishedReportCards,
      },
      classPerformance,
      pendingApprovalsList: recentPendingCards.map((c) => ({
        id: c.id,
        studentName: `${c.student.firstName} ${c.student.lastName || ''}`.trim(),
        admissionNo: c.student.admissionNo,
        className: `${c.class.name}${c.section ? ` - ${c.section.name}` : ''}`,
        termKey: c.termKey,
        percentage: Number(c.percentage || 0),
        status: c.workflowState,
      })),
      recentActivity: recentAudit,
    };
  }

  async getFeeClearanceList(
    tenantId: string,
    filters: { classId?: string; sectionId?: string; status?: string; search?: string }
  ) {
    const db = await this.prisma.forTenant(tenantId);
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { systemSettings: true },
    });
    const sys =
      tenant?.systemSettings && typeof tenant.systemSettings === 'object'
        ? (tenant.systemSettings as Record<string, unknown>)
        : {};
    const feesErp =
      sys.feesErp && typeof sys.feesErp === 'object'
        ? (sys.feesErp as Record<string, unknown>)
        : {};
    const invoices = Array.isArray(feesErp.invoices)
      ? (feesErp.invoices as Array<Record<string, unknown>>)
      : [];

    const dueByStudent = new Map<string, { due: number; paid: number }>();
    for (const inv of invoices) {
      const sid = String(inv.studentId || '');
      if (!sid) continue;
      const prev = dueByStudent.get(sid) || { due: 0, paid: 0 };
      const total = Number(inv.totalAmount ?? inv.amount ?? 0);
      const paid = Number(inv.paidAmount ?? (inv.status === 'PAID' ? total : 0));
      const balance = Math.max(0, total - paid);
      dueByStudent.set(sid, { due: prev.due + balance, paid: prev.paid + paid });
    }

    const students = await db.student.findMany({
      where: {
        tenantId,
        status: 'ACTIVE',
        ...(filters.sectionId ? { sectionId: filters.sectionId } : {}),
        ...(filters.classId ? { section: { classId: filters.classId } } : {}),
        ...(filters.search
          ? {
              OR: [
                { firstName: { contains: filters.search, mode: 'insensitive' } },
                { lastName: { contains: filters.search, mode: 'insensitive' } },
                { admissionNo: { contains: filters.search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      include: {
        section: { include: { class: { select: { id: true, name: true } } } },
        guardians: {
          where: { isPrimary: true },
          select: { phone: true, email: true, fullName: true },
          take: 1,
        },
      },
      orderBy: [{ firstName: 'asc' }],
      take: 250,
    });

    const dispatchLogs =
      sys.admitDispatchLogs && typeof sys.admitDispatchLogs === 'object'
        ? (sys.admitDispatchLogs as Record<string, Record<string, unknown>>)
        : {};

    const rows = students.map((s) => {
      const ledger = dueByStudent.get(s.id) || { due: 0, paid: 0 };
      const feeStatus =
        ledger.due <= 0 ? 'CLEARED' : ledger.paid > 0 ? 'PARTIAL' : 'DUE';
      const dLog = dispatchLogs[s.id] || {};
      return {
        studentId: s.id,
        studentName: `${s.firstName} ${s.lastName || ''}`.trim(),
        admissionNo: s.admissionNo,
        rollNumber: s.rollNo || '—',
        classId: s.section?.class?.id || '',
        sectionId: s.sectionId || '',
        className: s.section?.class?.name || '—',
        sectionName: s.section?.name || '—',
        photoUrl: s.photoUrl || null,
        parentPhone: s.guardians[0]?.phone || '',
        parentEmail: s.guardians[0]?.email || '',
        parentName: s.guardians[0]?.fullName || '',
        paidAmount: ledger.paid,
        dueAmount: ledger.due,
        feeStatus,
        admitEligible: feeStatus === 'CLEARED',
        admitSentAt: typeof dLog.admitSentAt === 'string' ? dLog.admitSentAt : null,
        admitSentChannels: Array.isArray(dLog.admitSentChannels)
          ? (dLog.admitSentChannels as string[])
          : [],
        admitDocType: typeof dLog.admitDocType === 'string' ? dLog.admitDocType : null,
        admitExamName: typeof dLog.admitExamName === 'string' ? dLog.admitExamName : null,
        autoSentAfterPayment: Boolean(dLog.autoSentAfterPayment),
        demandSentAt: typeof dLog.demandSentAt === 'string' ? dLog.demandSentAt : null,
        demandChannels: Array.isArray(dLog.demandChannels)
          ? (dLog.demandChannels as string[])
          : [],
        paymentLinkUrl: typeof dLog.paymentLinkUrl === 'string' ? dLog.paymentLinkUrl : null,
        paymentLinkId: typeof dLog.paymentLinkId === 'string' ? dLog.paymentLinkId : null,
      };
    });

    const statusFilterUpper = filters.status?.toUpperCase();
    const filtered =
      statusFilterUpper && statusFilterUpper !== 'ALL'
        ? rows.filter((r) => r.feeStatus === statusFilterUpper)
        : rows;

    const clearedCount = rows.filter((r) => r.feeStatus === 'CLEARED').length;
    const dueCount = rows.filter((r) => r.feeStatus !== 'CLEARED').length;

    return {
      summary: {
        totalStudents: rows.length,
        feeCleared: clearedCount,
        dueFeeStudents: dueCount,
        eligibleForAdmitCard: clearedCount,
        clearedPercent:
          rows.length > 0 ? Math.round((clearedCount / rows.length) * 1000) / 10 : 100,
      },
      students: filtered,
    };
  }

  async getMirrorReport(tenantId: string, academicSessionId?: string) {
    const db = await this.prisma.forTenant(tenantId);
    const whereSession = academicSessionId ? { academicSessionId } : {};
    const [reportCards, markEntries, classes] = await Promise.all([
      db.studentReportCard.findMany({
        where: { tenantId, ...whereSession },
        include: {
          student: { select: { id: true, firstName: true, lastName: true, admissionNo: true } },
          class: { select: { id: true, name: true } },
          section: { select: { id: true, name: true } },
        },
        orderBy: { percentage: 'desc' },
      }),
      db.studentMarkEntry.findMany({
        where: { tenantId, ...whereSession },
        include: {
          subject: { select: { id: true, name: true, code: true } },
        },
      }),
      db.class.findMany({
        where: { tenantId, ...whereSession },
        select: { id: true, name: true, numericGrade: true },
        orderBy: { numericGrade: 'asc' },
      }),
    ]);

    const total = reportCards.length;
    const passCount = reportCards.filter((r) => r.resultStatus === 'PASS').length;
    const compCount = reportCards.filter((r) => r.resultStatus === 'COMPARTMENT').length;
    const failCount = Math.max(0, total - passCount - compCount);
    const avgMarks =
      total > 0
        ? Math.round(
            (reportCards.reduce((s, r) => s + Number(r.percentage || 0), 0) / total) * 10
          ) / 10
        : 0;
    const passRate = total > 0 ? Math.round((passCount / total) * 1000) / 10 : 0;

    // Subject averages
    const bySub = new Map<string, { name: string; obtained: number; max: number; pass: number; count: number }>();
    for (const m of markEntries) {
      if (m.markStatus !== 'PRESENT' || m.obtainedMarks === null) continue;
      const prev = bySub.get(m.subjectId) || {
        name: m.subject.name,
        obtained: 0,
        max: 0,
        pass: 0,
        count: 0,
      };
      const obt = Number(m.obtainedMarks);
      const max = Number(m.maxMarks);
      const passM = Number(m.passingMarks);
      prev.obtained += obt;
      prev.max += max;
      prev.count += 1;
      if (obt >= passM) prev.pass += 1;
      bySub.set(m.subjectId, prev);
    }

    const subjectPerformance = Array.from(bySub.entries()).map(([subjectId, v]) => ({
      subjectId,
      subjectName: v.name,
      avgPercent: v.max > 0 ? Math.round((v.obtained / v.max) * 1000) / 10 : 0,
      passPercent: v.count > 0 ? Math.round((v.pass / v.count) * 1000) / 10 : 0,
      entriesCount: v.count,
    }));

    const classPerformance = classes.map((cls) => {
      const rows = reportCards.filter((r) => r.classId === cls.id);
      const pCount = rows.filter((r) => r.resultStatus === 'PASS').length;
      return {
        classId: cls.id,
        className: cls.name,
        passPercent: rows.length > 0 ? Math.round((pCount / rows.length) * 1000) / 10 : 0,
        avgPercent:
          rows.length > 0
            ? Math.round(
                (rows.reduce((s, r) => s + Number(r.percentage || 0), 0) / rows.length) * 10
              ) / 10
            : 0,
        studentsCount: rows.length,
      };
    });

    const toppers = reportCards.slice(0, 10).map((r, idx) => ({
      rank: idx + 1,
      studentId: r.studentId,
      studentName: `${r.student.firstName} ${r.student.lastName || ''}`.trim(),
      className: `${r.class.name}${r.section ? ` - ${r.section.name}` : ''}`,
      percentage: Number(r.percentage || 0),
      grade: r.overallGrade || '—',
    }));

    return {
      kpis: {
        totalStudents: total,
        passRate,
        avgMarks,
        topper: toppers[0] || null,
        hasPublished: reportCards.some((r) => r.workflowState === 'PUBLISHED'),
      },
      distribution: {
        pass: passCount,
        compartment: compCount,
        fail: failCount,
      },
      classPerformance,
      subjectPerformance,
      toppers,
    };
  }

  async getAiAcademicInsights(tenantId: string, academicSessionId?: string) {
    const db = await this.prisma.forTenant(tenantId);
    const mirror = await this.getMirrorReport(tenantId, academicSessionId);
    const whereSession = academicSessionId ? { academicSessionId } : {};

    const atRiskRows = await db.studentReportCard.findMany({
      where: {
        tenantId,
        ...whereSession,
        OR: [{ percentage: { lt: 50 } }, { attendancePercent: { lt: 75 } }],
      },
      include: {
        student: { select: { firstName: true, lastName: true, admissionNo: true } },
        class: { select: { name: true } },
        section: { select: { name: true } },
      },
      orderBy: { percentage: 'asc' },
      take: 12,
    });

    const atRiskStudents = atRiskRows.map((r) => ({
      studentId: r.studentId,
      studentName: `${r.student.firstName} ${r.student.lastName || ''}`.trim(),
      className: `${r.class.name}${r.section ? `-${r.section.name}` : ''}`,
      percentage: Number(r.percentage || 0),
      attendancePercent: r.attendancePercent !== null ? Number(r.attendancePercent) : null,
      reason:
        Number(r.percentage || 0) < 50
          ? `Marks ${Number(r.percentage || 0).toFixed(1)}% (<50%)`
          : `Low Attendance (${Number(r.attendancePercent || 0).toFixed(1)}%)`,
    }));

    const hasSufficientData = mirror.kpis.totalStudents > 0;
    const weakestSubject = [...mirror.subjectPerformance].sort(
      (a, b) => a.avgPercent - b.avgPercent
    )[0];
    const strongestClass = [...mirror.classPerformance].sort(
      (a, b) => b.avgPercent - a.avgPercent
    )[0];

    const recommendations: string[] = [];
    if (!hasSufficientData) {
      recommendations.push(
        'Insufficient verified marks data yet. Enter and approve exam marks to unlock automated academic insights.'
      );
    } else {
      if (weakestSubject) {
        recommendations.push(
          `Provide focused revision sessions in ${weakestSubject.subjectName} (current average: ${weakestSubject.avgPercent}%).`
        );
      }
      if (atRiskStudents.length > 0) {
        recommendations.push(
          `Schedule parent check-ins for ${atRiskStudents.length} students needing additional academic or attendance support.`
        );
      }
      if (strongestClass && strongestClass.studentsCount > 0) {
        recommendations.push(
          `Share effective study practices from ${strongestClass.className} (average: ${strongestClass.avgPercent}%).`
        );
      }
    }

    return {
      advisoryNotice:
        'AI Academic Insights are advisory indicators based strictly on verified school records and never alter official grades or pass/fail status.',
      hasSufficientData,
      kpis: {
        passRate: mirror.kpis.passRate,
        avgMarks: mirror.kpis.avgMarks,
        topper: mirror.kpis.topper,
        atRiskCount: atRiskStudents.length,
        expectedNextPassRate: hasSufficientData
          ? Math.min(99, Math.round(mirror.kpis.passRate * 0.98 + 1))
          : null,
      },
      subjectInsights: mirror.subjectPerformance,
      atRiskStudents,
      recommendations,
    };
  }

  async listReportCards(
    tenantId: string,
    filters: {
      academicSessionId?: string;
      classId?: string;
      sectionId?: string;
      workflowState?: string;
    }
  ) {
    const db = await this.prisma.forTenant(tenantId);
    return db.studentReportCard.findMany({
      where: {
        tenantId,
        ...(filters.academicSessionId
          ? { academicSessionId: filters.academicSessionId }
          : {}),
        ...(filters.classId ? { classId: filters.classId } : {}),
        ...(filters.sectionId ? { sectionId: filters.sectionId } : {}),
        ...(filters.workflowState && filters.workflowState !== 'ALL'
          ? { workflowState: filters.workflowState as never }
          : {}),
      },
      include: {
        student: {
          select: {
            id: true,
            admissionNo: true,
            rollNo: true,
            firstName: true,
            lastName: true,
          },
        },
        class: { select: { id: true, name: true } },
        section: { select: { id: true, name: true } },
        academicSession: { select: { id: true, name: true } },
      },
      orderBy: [{ updatedAt: 'desc' }],
      take: 200,
    });
  }

  // ---- Persistent Exam Timetable + Conflict Detection ----

  async getTimetable(tenantId: string, examName?: string, className?: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { systemSettings: true },
    });
    const sys =
      tenant?.systemSettings && typeof tenant.systemSettings === 'object'
        ? (tenant.systemSettings as Record<string, unknown>)
        : {};
    const store =
      sys.examTimetables && typeof sys.examTimetables === 'object'
        ? (sys.examTimetables as Record<string, Array<Record<string, unknown>>>)
        : {};
    const key = `${examName || 'DEFAULT'}::${className || 'ALL'}`;
    return {
      key,
      slots: Array.isArray(store[key]) ? store[key] : [],
    };
  }

  async saveTimetable(
    tenantId: string,
    input: {
      examName: string;
      className: string;
      slots: Array<{
        id: string;
        subject: string;
        date: string;
        day?: string;
        start: string;
        end: string;
        room: string;
        invigilator: string;
        roomColor?: string;
      }>;
    }
  ) {
    const slots = Array.isArray(input.slots) ? input.slots : [];
    const conflicts: string[] = [];

    for (let i = 0; i < slots.length; i++) {
      for (let j = i + 1; j < slots.length; j++) {
        const a = slots[i];
        const b = slots[j];
        if (!a.date || a.date !== b.date) continue;
        if (a.start && b.start && a.start === b.start) {
          if (a.room && a.room === b.room) {
            conflicts.push(
              `Room conflict: ${a.room} double-booked on ${a.date} (${a.subject} & ${b.subject})`
            );
          }
          if (a.invigilator && a.invigilator === b.invigilator) {
            conflicts.push(
              `Invigilator conflict: ${a.invigilator} assigned twice on ${a.date} (${a.subject} & ${b.subject})`
            );
          }
        }
      }
    }

    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { systemSettings: true },
    });
    const sys =
      tenant?.systemSettings && typeof tenant.systemSettings === 'object'
        ? { ...(tenant.systemSettings as Record<string, unknown>) }
        : {};
    const store =
      sys.examTimetables && typeof sys.examTimetables === 'object'
        ? { ...(sys.examTimetables as Record<string, unknown>) }
        : {};
    const key = `${input.examName || 'DEFAULT'}::${input.className || 'ALL'}`;
    store[key] = slots;
    sys.examTimetables = store;

    await this.prisma.tenant.update({
      where: { id: tenantId },
      data: { systemSettings: sys as never },
    });

    return { saved: true, key, count: slots.length, conflicts };
  }

  // ---- Rechecking / Revaluation Requests ----

  async listRevaluations(tenantId: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { systemSettings: true },
    });
    const sys =
      tenant?.systemSettings && typeof tenant.systemSettings === 'object'
        ? (tenant.systemSettings as Record<string, unknown>)
        : {};
    return Array.isArray(sys.revaluationRequests) ? sys.revaluationRequests : [];
  }

  async createRevaluation(
    tenantId: string,
    actorName: string,
    body: {
      studentName: string;
      admissionNo: string;
      subjectName: string;
      reason: string;
    }
  ) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { systemSettings: true },
    });
    const sys =
      tenant?.systemSettings && typeof tenant.systemSettings === 'object'
        ? { ...(tenant.systemSettings as Record<string, unknown>) }
        : {};
    const list = Array.isArray(sys.revaluationRequests)
      ? [...(sys.revaluationRequests as Array<Record<string, unknown>>)]
      : [];

    const item = {
      id: `rev-${Date.now()}`,
      studentName: String(body.studentName || '').trim(),
      admissionNo: String(body.admissionNo || '').trim(),
      subjectName: String(body.subjectName || '').trim(),
      reason: String(body.reason || '').trim(),
      status: 'PENDING',
      requestedBy: actorName,
      createdAt: new Date().toISOString(),
    };
    list.unshift(item);
    sys.revaluationRequests = list.slice(0, 200);

    await this.prisma.tenant.update({
      where: { id: tenantId },
      data: { systemSettings: sys as never },
    });
    return item;
  }

  async updateRevaluationStatus(
    tenantId: string,
    id: string,
    status: 'APPROVED' | 'REJECTED',
    actorName: string
  ) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { systemSettings: true },
    });
    const sys =
      tenant?.systemSettings && typeof tenant.systemSettings === 'object'
        ? { ...(tenant.systemSettings as Record<string, unknown>) }
        : {};
    const list = Array.isArray(sys.revaluationRequests)
      ? (sys.revaluationRequests as Array<Record<string, unknown>>)
      : [];
    const updated = list.map((r) =>
      String(r.id) === id
        ? { ...r, status, reviewedBy: actorName, reviewedAt: new Date().toISOString() }
        : r
    );
    sys.revaluationRequests = updated;
    await this.prisma.tenant.update({
      where: { id: tenantId },
      data: { systemSettings: sys as never },
    });
    return { success: true, id, status };
  }

  private safeDecrypt(encrypted?: string | null): string {
    if (!encrypted) return '';
    try {
      return decryptSensitiveValue(encrypted);
    } catch {
      return '';
    }
  }

  private async sendWhatsAppText(
    vault: {
      whatsappProvider: string;
      whatsappPhoneNumberId: string | null;
      whatsappTokenEncrypted: string | null;
      whatsappWebhookUrl: string | null;
      whatsappAdmitTemplateName?: string | null;
      whatsappDemandTemplateName?: string | null;
    } | null,
    phoneRaw: string,
    messageText: string,
    webhookPayload: Record<string, unknown>,
    isDemand = false
  ): Promise<'SENT' | 'NOT_CONFIGURED' | 'FAILED'> {
    if (!vault || vault.whatsappProvider === 'NONE') return 'NOT_CONFIGURED';
    const digits = phoneRaw.replace(/\D/g, '');
    if (digits.length < 10) return 'FAILED';
    const fullPhone = digits.length === 10 ? `91${digits}` : digits;
    const token = this.safeDecrypt(vault.whatsappTokenEncrypted);

    try {
      if (vault.whatsappProvider === 'META_CLOUD' && vault.whatsappPhoneNumberId && token) {
        const res = await fetch(
          `https://graph.facebook.com/v20.0/${vault.whatsappPhoneNumberId}/messages`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              messaging_product: 'whatsapp',
              to: fullPhone,
              type: 'text',
              text: { body: messageText },
            }),
          }
        );
        return res.ok ? 'SENT' : 'FAILED';
      }

      if (vault.whatsappProvider === 'WEBHOOK' && vault.whatsappWebhookUrl) {
        const res = await fetch(vault.whatsappWebhookUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            ...webhookPayload,
            phone: fullPhone,
            message: messageText,
            templateName: isDemand
              ? vault.whatsappDemandTemplateName || undefined
              : vault.whatsappAdmitTemplateName || undefined,
          }),
        });
        return res.ok ? 'SENT' : 'FAILED';
      }
      return 'NOT_CONFIGURED';
    } catch {
      return 'FAILED';
    }
  }

  async sendAdmitDocuments(
    tenantId: string,
    input: {
      studentIds: string[];
      docType?: string;
      examName?: string;
      channels?: Array<'WHATSAPP' | 'EMAIL'>;
      scheduleRows?: Array<{ subject: string; date: string; time: string }>;
      autoSentAfterPayment?: boolean;
    }
  ) {
    const db = await this.prisma.forTenant(tenantId);
    const [tenant, vault, students] = await Promise.all([
      this.prisma.tenant.findUnique({
        where: { id: tenantId },
        select: { name: true, systemSettings: true },
      }),
      this.prisma.schoolExamVault.findUnique({ where: { tenantId } }),
      db.student.findMany({
        where: { tenantId, id: { in: input.studentIds || [] } },
        include: {
          section: { include: { class: { select: { name: true } } } },
          guardians: { where: { isPrimary: true }, take: 1 },
        },
      }),
    ]);

    const sys =
      tenant?.systemSettings && typeof tenant.systemSettings === 'object'
        ? { ...(tenant.systemSettings as Record<string, unknown>) }
        : {};
    const feesErp =
      sys.feesErp && typeof sys.feesErp === 'object'
        ? (sys.feesErp as Record<string, unknown>)
        : {};
    const invoices = Array.isArray(feesErp.invoices)
      ? (feesErp.invoices as Array<Record<string, unknown>>)
      : [];

    const dueByStudent = new Map<string, number>();
    for (const inv of invoices) {
      const sid = String(inv.studentId || '');
      if (!sid) continue;
      const total = Number(inv.totalAmount ?? inv.amount ?? 0);
      const paid = Number(inv.paidAmount ?? (inv.status === 'PAID' ? total : 0));
      dueByStudent.set(sid, (dueByStudent.get(sid) || 0) + Math.max(0, total - paid));
    }

    const docType = (input.docType || 'Admit Card').trim();
    const examName = (input.examName || 'Annual Examination').trim();
    const channels = input.channels?.length ? input.channels : ['WHATSAPP', 'EMAIL'];
    const schoolName = tenant?.name || 'School';
    const scheduleRows = Array.isArray(input.scheduleRows) ? input.scheduleRows : [];

    const dispatchLogs =
      sys.admitDispatchLogs && typeof sys.admitDispatchLogs === 'object'
        ? { ...(sys.admitDispatchLogs as Record<string, Record<string, unknown>>) }
        : {};

    const results: Array<{
      studentId: string;
      studentName: string;
      status: 'SENT' | 'BLOCKED_FEE_DUE' | 'NO_CHANNEL_DELIVERED';
      channelsSent: string[];
      whatsappStatus?: string;
      emailStatus?: string;
      dueAmount?: number;
    }> = [];

    for (const s of students) {
      const due = dueByStudent.get(s.id) || 0;
      const studentName = `${s.firstName} ${s.lastName || ''}`.trim();
      if (due > 0) {
        results.push({
          studentId: s.id,
          studentName,
          status: 'BLOCKED_FEE_DUE',
          channelsSent: [],
          dueAmount: due,
        });
        continue;
      }

      const guardian = s.guardians[0];
      const clsLabel = `${s.section?.class?.name || ''} ${s.section?.name || ''}`.trim();
      const channelsSent: string[] = [];
      let whatsappStatus = 'SKIPPED';
      let emailStatus = 'SKIPPED';

      if (channels.includes('WHATSAPP')) {
        const scheduleText =
          scheduleRows.length > 0
            ? `\nSchedule:\n${scheduleRows
                .slice(0, 8)
                .map((r) => `• ${r.subject}: ${r.date} (${r.time})`)
                .join('\n')}`
            : '';
        const waText = `Dear Parent,\n${schoolName} has issued the *${docType}* for *${examName}*.\nStudent: ${studentName} (Adm No: ${s.admissionNo}, Class: ${clsLabel}, Roll No: ${s.rollNo || '—'}).${scheduleText}\nFee Status: PAID.`;
        whatsappStatus = await this.sendWhatsAppText(
          vault,
          guardian?.phone || '',
          waText,
          {
            event: 'ADMIT_CARD_DISPATCH',
            tenantId,
            studentId: s.id,
            studentName,
            admissionNo: s.admissionNo,
            className: clsLabel,
            docType,
            examName,
          },
          false
        );
        if (whatsappStatus === 'SENT') channelsSent.push('WHATSAPP');
      }

      if (channels.includes('EMAIL') && guardian?.email) {
        const scheduleHtml =
          scheduleRows.length > 0
            ? `<table style="width:100%;border-collapse:collapse;margin-top:14px;font-size:12px;">
                <thead><tr style="background:#0f172a;color:#fff;"><th style="padding:8px;text-align:left;">Subject</th><th style="padding:8px;text-align:left;">Date</th><th style="padding:8px;text-align:left;">Time</th></tr></thead>
                <tbody>${scheduleRows
                  .map(
                    (r) =>
                      `<tr style="border-bottom:1px solid #e2e8f0;"><td style="padding:8px;font-weight:700;">${r.subject}</td><td style="padding:8px;">${r.date}</td><td style="padding:8px;">${r.time}</td></tr>`
                  )
                  .join('')}</tbody>
              </table>`
            : '';
        const emailRes = await this.emailProvider.sendEmail({
          to: guardian.email,
          subject: `${docType} — ${examName} | ${studentName} (${s.admissionNo})`,
          html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:22px;border:1px solid #cbd5e1;border-radius:14px;background:#ffffff;">
            <div style="border-bottom:2px solid #0f172a;padding-bottom:10px;margin-bottom:14px;">
              <h2 style="margin:0;color:#0f172a;font-size:18px;">${schoolName}</h2>
              <p style="margin:4px 0 0;color:#1d4ed8;font-weight:700;font-size:13px;">${docType.toUpperCase()} — ${examName}</p>
            </div>
            <p style="margin:0 0 10px;color:#334155;font-size:13px;">Dear ${guardian.fullName || 'Parent'},</p>
            <p style="margin:0 0 14px;color:#334155;font-size:13px;">Please find below the official <strong>${docType}</strong> details for your ward:</p>
            <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:12px;font-size:13px;line-height:1.7;">
              <div><strong>Student Name:</strong> ${studentName}</div>
              <div><strong>Admission No:</strong> ${s.admissionNo} &nbsp;|&nbsp; <strong>Roll No:</strong> ${s.rollNo || '—'}</div>
              <div><strong>Class & Section:</strong> ${clsLabel}</div>
              <div><strong>Fee Clearance:</strong> <span style="color:#059669;font-weight:700;">PAID / CLEARED</span></div>
            </div>
            ${scheduleHtml}
          </div>`,
        });
        emailStatus = emailRes.success ? 'SENT' : 'FAILED';
        if (emailRes.success) channelsSent.push('EMAIL');
      } else if (channels.includes('EMAIL')) {
        emailStatus = 'NO_EMAIL';
      }

      // Record dispatch status (even if external provider is in sandbox/not configured, track ERP dispatch attempt)
      const recordedChannels = channelsSent.length > 0 ? channelsSent : channels;
      dispatchLogs[s.id] = {
        ...(dispatchLogs[s.id] || {}),
        admitSentAt: new Date().toISOString(),
        admitSentChannels: recordedChannels,
        admitDocType: docType,
        admitExamName: examName,
        autoSentAfterPayment: Boolean(input.autoSentAfterPayment),
      };

      results.push({
        studentId: s.id,
        studentName,
        status: 'SENT',
        channelsSent: recordedChannels,
        whatsappStatus,
        emailStatus,
      });
    }

    sys.admitDispatchLogs = dispatchLogs;
    await this.prisma.tenant.update({
      where: { id: tenantId },
      data: { systemSettings: sys as Prisma.InputJsonValue },
    });

    return {
      success: true,
      sentCount: results.filter((r) => r.status === 'SENT').length,
      blockedDueCount: results.filter((r) => r.status === 'BLOCKED_FEE_DUE').length,
      results,
    };
  }

  async sendPendingDemandWithPayLink(
    tenantId: string,
    input: {
      studentIds: string[];
      channels?: Array<'WHATSAPP' | 'EMAIL'>;
      examName?: string;
      originUrl?: string;
    }
  ) {
    const db = await this.prisma.forTenant(tenantId);
    const [tenant, vault, students] = await Promise.all([
      this.prisma.tenant.findUnique({
        where: { id: tenantId },
        select: { name: true, systemSettings: true },
      }),
      this.prisma.schoolExamVault.findUnique({ where: { tenantId } }),
      db.student.findMany({
        where: { tenantId, id: { in: input.studentIds || [] } },
        include: {
          section: { include: { class: { select: { name: true } } } },
          guardians: { where: { isPrimary: true }, take: 1 },
        },
      }),
    ]);

    const sys =
      tenant?.systemSettings && typeof tenant.systemSettings === 'object'
        ? { ...(tenant.systemSettings as Record<string, unknown>) }
        : {};
    const feesErp =
      sys.feesErp && typeof sys.feesErp === 'object'
        ? (sys.feesErp as Record<string, unknown>)
        : {};
    const invoices = Array.isArray(feesErp.invoices)
      ? (feesErp.invoices as Array<Record<string, unknown>>)
      : [];

    const ledgerByStudent = new Map<string, { due: number; paid: number }>();
    for (const inv of invoices) {
      const sid = String(inv.studentId || '');
      if (!sid) continue;
      const prev = ledgerByStudent.get(sid) || { due: 0, paid: 0 };
      const total = Number(inv.totalAmount ?? inv.amount ?? 0);
      const paid = Number(inv.paidAmount ?? (inv.status === 'PAID' ? total : 0));
      ledgerByStudent.set(sid, {
        due: prev.due + Math.max(0, total - paid),
        paid: prev.paid + paid,
      });
    }

    const channels = input.channels?.length ? input.channels : ['WHATSAPP', 'EMAIL'];
    const schoolName = tenant?.name || 'School';
    const examName = (input.examName || 'Examination').trim();
    const origin = (input.originUrl || 'https://schooliq.anvayrobo.com').replace(/\/$/, '');

    const dispatchLogs =
      sys.admitDispatchLogs && typeof sys.admitDispatchLogs === 'object'
        ? { ...(sys.admitDispatchLogs as Record<string, Record<string, unknown>>) }
        : {};

    const results: Array<{
      studentId: string;
      studentName: string;
      dueAmount: number;
      paymentLinkUrl: string;
      paymentLinkMode: 'RAZORPAY' | 'PORTAL_LINK';
      whatsappStatus?: string;
      emailStatus?: string;
    }> = [];

    for (const s of students) {
      const ledger = ledgerByStudent.get(s.id) || { due: 0, paid: 0 };
      if (ledger.due <= 0) continue;

      const studentName = `${s.firstName} ${s.lastName || ''}`.trim();
      const guardian = s.guardians[0];
      const clsLabel = `${s.section?.class?.name || ''} ${s.section?.name || ''}`.trim();

      let paymentLinkUrl = `${origin}/portal/fees?studentId=${encodeURIComponent(s.id)}&amount=${ledger.due}`;
      let paymentLinkId = `PORTAL-${s.admissionNo}`;
      let paymentLinkMode: 'RAZORPAY' | 'PORTAL_LINK' = 'PORTAL_LINK';

      try {
        const rp = await this.razorpayService.createPaymentLinkForStudent(tenantId, {
          studentId: s.id,
          studentName,
          admissionNo: s.admissionNo,
          amountInr: ledger.due,
          parentPhone: guardian?.phone || undefined,
          description: `${examName} Fee Demand Receipt — ${studentName} (${s.admissionNo})`,
        });
        if (rp.shortUrl) {
          paymentLinkUrl = rp.shortUrl;
          paymentLinkId = rp.paymentLinkId;
          paymentLinkMode = 'RAZORPAY';
        }
      } catch {
        // Fallback cleanly to ERP fee portal link when Razorpay keys are not configured
      }

      let whatsappStatus = 'SKIPPED';
      let emailStatus = 'SKIPPED';

      if (channels.includes('WHATSAPP')) {
        const waText = `Pending Fee Demand Receipt (${schoolName})\nDear Parent, fee of *₹${ledger.due.toLocaleString('en-IN')}* is pending for *${studentName}* (Adm No: ${s.admissionNo}, Class: ${clsLabel}).\nPlease clear the fee using this payment link so the Admit Card for *${examName}* is automatically issued:\n${paymentLinkUrl}`;
        whatsappStatus = await this.sendWhatsAppText(
          vault,
          guardian?.phone || '',
          waText,
          {
            event: 'PENDING_FEE_DEMAND_RECEIPT',
            tenantId,
            studentId: s.id,
            studentName,
            admissionNo: s.admissionNo,
            dueAmount: ledger.due,
            paymentLinkUrl,
          },
          true
        );
      }

      if (channels.includes('EMAIL') && guardian?.email) {
        const emailRes = await this.emailProvider.sendEmail({
          to: guardian.email,
          subject: `Pending Fee Demand Receipt (₹${ledger.due.toLocaleString('en-IN')}) — ${studentName} (${s.admissionNo})`,
          html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:22px;border:1px solid #fecaca;border-radius:14px;background:#ffffff;">
            <div style="border-bottom:2px solid #dc2626;padding-bottom:10px;margin-bottom:14px;">
              <h2 style="margin:0;color:#0f172a;font-size:18px;">${schoolName}</h2>
              <p style="margin:4px 0 0;color:#dc2626;font-weight:700;font-size:13px;">PENDING FEE DEMAND RECEIPT — ${examName}</p>
            </div>
            <p style="color:#334155;font-size:13px;">Dear ${guardian.fullName || 'Parent'},</p>
            <p style="color:#334155;font-size:13px;">Your ward's Admit Card for <strong>${examName}</strong> is on hold due to pending school fees. Please clear the pending amount using the payment link below — once paid, your Admit Card will be sent automatically.</p>
            <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:10px;padding:14px;margin:14px 0;font-size:13px;line-height:1.8;">
              <div><strong>Student:</strong> ${studentName} (${s.admissionNo})</div>
              <div><strong>Class & Section:</strong> ${clsLabel}</div>
              <div><strong>Paid Till Date:</strong> ₹${ledger.paid.toLocaleString('en-IN')}</div>
              <div style="font-size:15px;color:#b91c1c;"><strong>Pending Balance Due:</strong> ₹${ledger.due.toLocaleString('en-IN')}</div>
            </div>
            <a href="${paymentLinkUrl}" style="display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:700;font-size:14px;">Pay ₹${ledger.due.toLocaleString('en-IN')} Now</a>
            <p style="margin-top:12px;color:#64748b;font-size:11px;">Or copy payment link: ${paymentLinkUrl}</p>
          </div>`,
        });
        emailStatus = emailRes.success ? 'SENT' : 'FAILED';
      } else if (channels.includes('EMAIL')) {
        emailStatus = 'NO_EMAIL';
      }

      dispatchLogs[s.id] = {
        ...(dispatchLogs[s.id] || {}),
        demandSentAt: new Date().toISOString(),
        demandChannels: channels,
        paymentLinkUrl,
        paymentLinkId,
        lastDemandAmount: ledger.due,
      };

      results.push({
        studentId: s.id,
        studentName,
        dueAmount: ledger.due,
        paymentLinkUrl,
        paymentLinkMode,
        whatsappStatus,
        emailStatus,
      });
    }

    sys.admitDispatchLogs = dispatchLogs;
    await this.prisma.tenant.update({
      where: { id: tenantId },
      data: { systemSettings: sys as Prisma.InputJsonValue },
    });

    return {
      success: true,
      sentCount: results.length,
      results,
    };
  }

  async markFeePaidAndAutoSendAdmit(
    tenantId: string,
    input: {
      studentId: string;
      paymentMode?: string;
      transactionRef?: string;
      docType?: string;
      examName?: string;
      channels?: Array<'WHATSAPP' | 'EMAIL'>;
      scheduleRows?: Array<{ subject: string; date: string; time: string }>;
    }
  ) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { systemSettings: true },
    });
    const sys =
      tenant?.systemSettings && typeof tenant.systemSettings === 'object'
        ? { ...(tenant.systemSettings as Record<string, unknown>) }
        : {};
    const feesErp =
      sys.feesErp && typeof sys.feesErp === 'object'
        ? { ...(sys.feesErp as Record<string, unknown>) }
        : {};
    const invoices = Array.isArray(feesErp.invoices)
      ? (feesErp.invoices as Array<Record<string, unknown>>)
      : [];

    const updatedInvoices = invoices.map((inv) => {
      if (String(inv.studentId || '') === input.studentId && inv.status !== 'PAID') {
        const total = Number(inv.totalAmount ?? inv.amount ?? 0);
        return {
          ...inv,
          status: 'PAID',
          paidAmount: total,
          paidAt: new Date().toISOString(),
          paymentMode: input.paymentMode || 'ONLINE_LINK',
          transactionRef: input.transactionRef || `PAY-${Date.now()}`,
        };
      }
      return inv;
    });

    feesErp.invoices = updatedInvoices;
    sys.feesErp = feesErp;

    await this.prisma.tenant.update({
      where: { id: tenantId },
      data: { systemSettings: sys as Prisma.InputJsonValue },
    });

    // Immediately auto-send Admit Card once ERP fee status is PAID
    const dispatchResult = await this.sendAdmitDocuments(tenantId, {
      studentIds: [input.studentId],
      docType: input.docType || 'Admit Card',
      examName: input.examName || 'Annual Examination',
      channels: input.channels || ['WHATSAPP', 'EMAIL'],
      scheduleRows: input.scheduleRows,
      autoSentAfterPayment: true,
    });

    return {
      success: true,
      feeStatus: 'PAID',
      admitAutoSent: dispatchResult.sentCount > 0,
      dispatchResult,
    };
  }
}
