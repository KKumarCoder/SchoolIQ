import { execFile } from 'node:child_process';
import { createRequire } from 'node:module';
import { promisify } from 'node:util';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient, type Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  decryptDatabaseUrl,
  encryptDatabaseUrl,
  maskPostgresUrl,
  validatePostgresUrl,
} from '../prisma/db-vault.util.js';

const execFileAsync = promisify(execFile);

@Injectable()
export class TenantDbService {
  constructor(private readonly prisma: PrismaService) {}

  async getConfig(tenantId: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { id: true, name: true, schoolCode: true, systemSettings: true },
    });
    if (!tenant) throw new NotFoundException('School tenant not found.');

    const settings =
      tenant.systemSettings && typeof tenant.systemSettings === 'object'
        ? (tenant.systemSettings as Record<string, any>)
        : {};
    const dedicated = settings.dedicatedDb || {};

    return {
      success: true,
      tenantId: tenant.id,
      schoolName: tenant.name,
      schoolCode: tenant.schoolCode,
      enabled: Boolean(dedicated.enabled),
      hasUrl: Boolean(dedicated.encryptedUrl),
      maskedUrl: dedicated.maskedUrl || '',
      host: dedicated.host || '',
      schemaInitialized: Boolean(dedicated.schemaInitialized),
      lastSyncedAt: dedicated.lastSyncedAt || null,
      lastTransferSummary: dedicated.lastTransferSummary || null,
    };
  }

  async testConnection(rawUrl: string) {
    let cleanUrl = validatePostgresUrl(rawUrl);
    const parsed = new URL(cleanUrl);
    if (parsed.hostname.includes('neon.tech')) {
      parsed.searchParams.delete('channel_binding');
      if (!parsed.searchParams.has('connect_timeout')) {
        parsed.searchParams.set('connect_timeout', '30');
      }
      cleanUrl = parsed.toString();
    }
    const start = Date.now();
    const probe = new PrismaClient({
      datasources: { db: { url: cleanUrl } },
    });
    try {
      for (let i = 1; i <= 3; i++) {
        try {
          await probe.$connect();
          await probe.$queryRawUnsafe('SELECT 1');
          break;
        } catch (err) {
          if (i === 3) throw err;
          await new Promise((r) => setTimeout(r, 1500));
        }
      }
      return {
        success: true,
        host: parsed.hostname,
        maskedUrl: maskPostgresUrl(cleanUrl),
        latencyMs: Date.now() - start,
        message: `Connected to ${parsed.hostname} successfully.`,
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      throw new BadRequestException(`Connection failed: ${msg}`);
    } finally {
      await probe.$disconnect().catch(() => {});
    }
  }

  async saveConfig(
    tenantId: string,
    actorId: string,
    body: { databaseUrl?: string; enabled?: boolean }
  ) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { id: true, systemSettings: true },
    });
    if (!tenant) throw new NotFoundException('School tenant not found.');

    const settings =
      tenant.systemSettings && typeof tenant.systemSettings === 'object'
        ? (tenant.systemSettings as Record<string, any>)
        : {};
    const prev = settings.dedicatedDb || {};

    let encryptedUrl = prev.encryptedUrl || '';
    let maskedUrl = prev.maskedUrl || '';
    let host = prev.host || '';
    let schemaInitialized = Boolean(prev.schemaInitialized);

    if (body?.databaseUrl && body.databaseUrl.trim()) {
      const cleanUrl = validatePostgresUrl(body.databaseUrl);
      const parsed = new URL(cleanUrl);
      encryptedUrl = encryptDatabaseUrl(cleanUrl);
      maskedUrl = maskPostgresUrl(cleanUrl);
      host = parsed.hostname;
      if (maskedUrl !== prev.maskedUrl) {
        schemaInitialized = false;
      }
    }

    const enabled =
      body?.enabled !== undefined ? Boolean(body.enabled) : Boolean(prev.enabled);

    if (enabled && !encryptedUrl) {
      throw new BadRequestException(
        'Please enter a valid Neon PostgreSQL URL before enabling Dedicated DB.'
      );
    }

    await this.prisma.tenant.update({
      where: { id: tenantId },
      data: {
        systemSettings: {
          ...settings,
          dedicatedDb: {
            ...prev,
            enabled,
            encryptedUrl,
            maskedUrl,
            host,
            schemaInitialized,
            updatedAt: new Date().toISOString(),
          },
        } as unknown as Prisma.InputJsonValue,
      },
    });

    await this.prisma.invalidateTenantClient(tenantId);

    try {
      await this.prisma.auditLog.create({
        data: {
          tenantId,
          userId: actorId,
          action: 'DEDICATED_DB_CONFIG_UPDATED',
          resource: 'Tenant',
          details: { enabled, host },
        },
      });
    } catch {}

    return this.getConfig(tenantId);
  }

  private normalizeTargetUrl(rawUrl: string): string {
    try {
      const parsed = new URL(rawUrl);
      if (parsed.hostname.includes('neon.tech')) {
        parsed.searchParams.delete('channel_binding');
        if (!parsed.searchParams.has('connect_timeout')) {
          parsed.searchParams.set('connect_timeout', '30');
        }
        return parsed.toString();
      }
    } catch {}
    return rawUrl;
  }

  private async resolveTargetUrl(tenantId: string, rawUrl?: string): Promise<string> {
    if (rawUrl && rawUrl.trim()) {
      return this.normalizeTargetUrl(validatePostgresUrl(rawUrl));
    }
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { systemSettings: true },
    });
    const settings =
      tenant?.systemSettings && typeof tenant.systemSettings === 'object'
        ? (tenant.systemSettings as Record<string, any>)
        : {};
    const enc = settings.dedicatedDb?.encryptedUrl;
    if (!enc) {
      throw new BadRequestException('No Dedicated Neon DB URL configured for this school.');
    }
    return this.normalizeTargetUrl(decryptDatabaseUrl(String(enc)));
  }

  async initSchema(tenantId: string, rawUrl?: string) {
    let targetUrl = await this.resolveTargetUrl(tenantId, rawUrl);
    try {
      const parsed = new URL(targetUrl);
      if (parsed.hostname.includes('neon.tech')) {
        parsed.searchParams.delete('channel_binding');
        if (!parsed.searchParams.has('connect_timeout')) {
          parsed.searchParams.set('connect_timeout', '30');
        }
        targetUrl = parsed.toString();
      }
    } catch {}

    // Wake up sleeping Neon compute before running prisma db push
    const wakeClient = new PrismaClient({ datasources: { db: { url: targetUrl } } });
    try {
      for (let i = 1; i <= 3; i++) {
        try {
          await wakeClient.$connect();
          await wakeClient.$queryRawUnsafe('SELECT 1');
          break;
        } catch (err) {
          if (i === 3) throw err;
          await new Promise((r) => setTimeout(r, 1500));
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      throw new BadRequestException(`Could not wake Neon DB before schema init: ${msg}`);
    } finally {
      await wakeClient.$disconnect().catch(() => {});
    }

    const localRequire = createRequire(import.meta.url);
    const prismaCli = localRequire.resolve('prisma/build/index.js');
    try {
      await execFileAsync(
        process.execPath,
        [prismaCli, 'db', 'push', '--skip-generate', '--accept-data-loss'],
        {
          cwd: process.cwd(),
          env: {
            ...process.env,
            DATABASE_URL: targetUrl,
            DIRECT_URL: targetUrl,
          },
          timeout: 120_000,
        }
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      throw new BadRequestException(`Schema initialization failed: ${msg}`);
    }

    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { systemSettings: true },
    });
    const settings =
      tenant?.systemSettings && typeof tenant.systemSettings === 'object'
        ? (tenant.systemSettings as Record<string, any>)
        : {};
    const prev = settings.dedicatedDb || {};

    await this.prisma.tenant.update({
      where: { id: tenantId },
      data: {
        systemSettings: {
          ...settings,
          dedicatedDb: {
            ...prev,
            schemaInitialized: true,
            schemaInitializedAt: new Date().toISOString(),
          },
        } as unknown as Prisma.InputJsonValue,
      },
    });

    return { success: true, message: 'All SchoolIQ tables initialized on Dedicated Neon DB.' };
  }

  async transferSchoolData(
    tenantId: string,
    rawUrl?: string,
    purgePlatformData = false
  ) {
    const targetUrl = await this.resolveTargetUrl(tenantId, rawUrl);

    const tenant = await this.prisma.tenant.findUnique({ where: { id: tenantId } });
    if (!tenant) throw new NotFoundException('School tenant not found.');

    const [
      memberships,
      bankAccounts,
      branches,
      sessions,
      classes,
      sections,
      subjects,
      students,
      guardians,
      enquiries,
      applications,
      gatePassPurposes,
      gateGuardAssignments,
      gatePasses,
      gatePassApprovals,
      gatePassOtps,
      gatePassQrTokens,
      gateExitTransactions,
      gatePassNotifications,
      gatePassAuditLogs,
      attendancePolicies,
      attendanceHolidays,
      attendanceDevices,
      hardwareConfigs,
      timetables,
      dailyAttendanceSessions,
      dailyAttendances,
      staffAttendances,
      leaveRequests,
      correctionRequests,
      gradingSchemes,
      assessmentPatterns,
      reportCardConfigs,
      schoolExamVaults,
      examCycles,
      exams,
      studentMarkEntries,
      studentReportCards,
      supportTickets,
      birthdayTemplates,
      birthdayMessageTemplates,
      birthdaySettings,
      birthdayGeneratedCards,
      birthdaySendHistory,
      auditLogs,
    ] = await Promise.all([
      this.prisma.tenantMembership.findMany({ where: { tenantId }, include: { user: true } }),
      this.prisma.tenantBankAccount.findMany({ where: { tenantId } }),
      this.prisma.branch.findMany({ where: { tenantId } }),
      this.prisma.academicSession.findMany({ where: { tenantId } }),
      this.prisma.class.findMany({ where: { tenantId } }),
      this.prisma.section.findMany({ where: { tenantId } }),
      this.prisma.subject.findMany({ where: { tenantId } }),
      this.prisma.student.findMany({ where: { tenantId } }),
      this.prisma.guardian.findMany({ where: { tenantId } }),
      this.prisma.enquiry.findMany({ where: { tenantId } }),
      this.prisma.admissionApplication.findMany({ where: { tenantId } }),
      this.prisma.gatePassPurpose.findMany({ where: { tenantId } }),
      this.prisma.gateGuardAssignment.findMany({ where: { tenantId } }),
      this.prisma.gatePass.findMany({ where: { tenantId } }),
      this.prisma.gatePassApproval.findMany({ where: { tenantId } }),
      this.prisma.gatePassOtpVerification.findMany({ where: { tenantId } }),
      this.prisma.gatePassQrToken.findMany({ where: { tenantId } }),
      this.prisma.gateExitTransaction.findMany({ where: { tenantId } }),
      this.prisma.gatePassNotification.findMany({ where: { tenantId } }),
      this.prisma.gatePassAuditLog.findMany({ where: { tenantId } }),
      this.prisma.attendancePolicy.findMany({ where: { tenantId } }),
      this.prisma.attendanceHoliday.findMany({ where: { tenantId } }),
      this.prisma.attendanceDevice.findMany({ where: { tenantId } }),
      this.prisma.hardwareConfig.findMany({ where: { tenantId } }),
      this.prisma.timetable.findMany({ where: { tenantId } }),
      this.prisma.dailyAttendanceSession.findMany({ where: { tenantId } }),
      this.prisma.dailyAttendance.findMany({ where: { tenantId } }),
      this.prisma.staffAttendance.findMany({ where: { tenantId } }),
      this.prisma.studentLeaveRequest.findMany({ where: { tenantId } }),
      this.prisma.attendanceCorrectionRequest.findMany({ where: { tenantId } }),
      this.prisma.gradingScheme.findMany({ where: { tenantId } }),
      this.prisma.assessmentPattern.findMany({ where: { tenantId } }),
      this.prisma.reportCardConfig.findMany({ where: { tenantId } }),
      this.prisma.schoolExamVault.findMany({ where: { tenantId } }),
      this.prisma.examCycle.findMany({ where: { tenantId } }),
      this.prisma.exam.findMany({ where: { tenantId } }),
      this.prisma.studentMarkEntry.findMany({ where: { tenantId } }),
      this.prisma.studentReportCard.findMany({ where: { tenantId } }),
      this.prisma.supportTicket.findMany({ where: { tenantId } }),
      this.prisma.birthdayTemplate.findMany({ where: { tenantId } }),
      this.prisma.birthdayMessageTemplate.findMany({ where: { tenantId } }),
      this.prisma.birthdayAutomationSettings.findMany({ where: { tenantId } }),
      this.prisma.birthdayGeneratedCard.findMany({ where: { tenantId } }),
      this.prisma.birthdaySendHistory.findMany({ where: { tenantId } }),
      this.prisma.auditLog.findMany({ where: { tenantId } }),
    ]);

    const enquiryIds = enquiries.map((e) => e.id);
    const timetableIds = timetables.map((t) => t.id);
    const gradingSchemeIds = gradingSchemes.map((g) => g.id);
    const patternIds = assessmentPatterns.map((p) => p.id);
    const ticketIds = supportTickets.map((t) => t.id);

    const [
      enquiryFollowUps,
      timetablePeriods,
      gradingSlabs,
      patternRules,
      ticketMessages,
    ] = await Promise.all([
      enquiryIds.length
        ? this.prisma.enquiryFollowUp.findMany({ where: { enquiryId: { in: enquiryIds } } })
        : Promise.resolve([]),
      timetableIds.length
        ? this.prisma.timetablePeriod.findMany({ where: { timetableId: { in: timetableIds } } })
        : Promise.resolve([]),
      gradingSchemeIds.length
        ? this.prisma.gradingSlab.findMany({ where: { gradingSchemeId: { in: gradingSchemeIds } } })
        : Promise.resolve([]),
      patternIds.length
        ? this.prisma.assessmentPatternRule.findMany({ where: { patternId: { in: patternIds } } })
        : Promise.resolve([]),
      ticketIds.length
        ? this.prisma.supportTicketMessage.findMany({ where: { ticketId: { in: ticketIds } } })
        : Promise.resolve([]),
    ]);

    const dest = new PrismaClient({
      datasources: { db: { url: targetUrl } },
      transactionOptions: { maxWait: 20000, timeout: 60000 },
    });

    const sanitizeRow = (row: Record<string, any>) => {
      const out: Record<string, any> = {};
      for (const [k, v] of Object.entries(row)) {
        if (v !== null && v !== undefined) out[k] = v;
      }
      return out;
    };

    const copyMany = async (modelName: string, rows: any[]) => {
      if (!rows.length) return 0;
      for (let i = 0; i < rows.length; i += 400) {
        await (dest as any)[modelName].createMany({
          data: rows.slice(i, i + 400).map(sanitizeRow),
          skipDuplicates: true,
        });
      }
      return rows.length;
    };

    try {
      for (let i = 1; i <= 3; i++) {
        try {
          await dest.$connect();
          await dest.$queryRawUnsafe('SELECT 1');
          break;
        } catch (err) {
          if (i === 3) throw err;
          await new Promise((r) => setTimeout(r, 1500));
        }
      }

      await dest.tenant.upsert({
        where: { id: tenant.id },
        create: tenant as any,
        update: tenant as any,
      });

      for (const m of memberships) {
        if (m.user) {
          await dest.user.upsert({
            where: { id: m.user.id },
            create: m.user as any,
            update: { name: m.user.name, email: m.user.email },
          });
        }
        const { user: _u, ...memData } = m as any;
        await dest.tenantMembership.upsert({
          where: { id: m.id },
          create: memData,
          update: memData,
        });
      }

      await copyMany('tenantBankAccount', bankAccounts);
      await copyMany('branch', branches);
      await copyMany('academicSession', sessions);
      await copyMany('class', classes);
      await copyMany('section', sections);
      await copyMany('subject', subjects);
      await copyMany('student', students);
      await copyMany('guardian', guardians);
      await copyMany('enquiry', enquiries);
      await copyMany('enquiryFollowUp', enquiryFollowUps);
      await copyMany('admissionApplication', applications);

      await copyMany('gatePassPurpose', gatePassPurposes);
      await copyMany('gateGuardAssignment', gateGuardAssignments);
      await copyMany('gatePass', gatePasses);
      await copyMany('gatePassApproval', gatePassApprovals);
      await copyMany('gatePassOtpVerification', gatePassOtps);
      await copyMany('gatePassQrToken', gatePassQrTokens);
      await copyMany('gateExitTransaction', gateExitTransactions);
      await copyMany('gatePassNotification', gatePassNotifications);
      await copyMany('gatePassAuditLog', gatePassAuditLogs);

      await copyMany('attendancePolicy', attendancePolicies);
      await copyMany('attendanceHoliday', attendanceHolidays);
      await copyMany('attendanceDevice', attendanceDevices);
      await copyMany('hardwareConfig', hardwareConfigs);
      await copyMany('timetable', timetables);
      await copyMany('timetablePeriod', timetablePeriods);
      await copyMany('dailyAttendanceSession', dailyAttendanceSessions);
      await copyMany('dailyAttendance', dailyAttendances);
      await copyMany('staffAttendance', staffAttendances);
      await copyMany('studentLeaveRequest', leaveRequests);
      await copyMany('attendanceCorrectionRequest', correctionRequests);

      await copyMany('gradingScheme', gradingSchemes);
      await copyMany('gradingSlab', gradingSlabs);
      await copyMany('assessmentPattern', assessmentPatterns);
      await copyMany('assessmentPatternRule', patternRules);
      await copyMany('reportCardConfig', reportCardConfigs);
      await copyMany('schoolExamVault', schoolExamVaults);
      await copyMany('examCycle', examCycles);
      await copyMany('exam', exams);
      await copyMany('studentMarkEntry', studentMarkEntries);
      await copyMany('studentReportCard', studentReportCards);

      await copyMany('supportTicket', supportTickets);
      await copyMany('supportTicketMessage', ticketMessages);
      await copyMany('birthdayTemplate', birthdayTemplates);
      await copyMany('birthdayMessageTemplate', birthdayMessageTemplates);
      await copyMany('birthdayAutomationSettings', birthdaySettings);
      await copyMany('birthdayGeneratedCard', birthdayGeneratedCards);
      await copyMany('birthdaySendHistory', birthdaySendHistory);
      await copyMany('auditLog', auditLogs);

      const summary = {
        branches: branches.length,
        sessions: sessions.length,
        classes: classes.length,
        sections: sections.length,
        subjects: subjects.length,
        students: students.length,
        guardians: guardians.length,
        gatePasses: gatePasses.length,
        attendanceRecords: dailyAttendances.length + staffAttendances.length,
        enquiries: enquiries.length,
        applications: applications.length,
        staffAccounts: memberships.length,
      };

      const settings =
        tenant.systemSettings && typeof tenant.systemSettings === 'object'
          ? { ...(tenant.systemSettings as Record<string, any>) }
          : {};
      const prev = settings.dedicatedDb || {};

      let purged = false;
      if (purgePlatformData) {
        await this.prisma.$transaction(async (tx) => {
          await tx.gatePassAuditLog.deleteMany({ where: { tenantId } });
          await tx.gatePassNotification.deleteMany({ where: { tenantId } });
          await tx.gateExitTransaction.deleteMany({ where: { tenantId } });
          await tx.gatePassQrToken.deleteMany({ where: { tenantId } });
          await tx.gatePassOtpVerification.deleteMany({ where: { tenantId } });
          await tx.gatePassApproval.deleteMany({ where: { tenantId } });
          await tx.gatePass.deleteMany({ where: { tenantId } });
          await tx.gateGuardAssignment.deleteMany({ where: { tenantId } });
          await tx.gatePassPurpose.deleteMany({ where: { tenantId } });
          await tx.dailyAttendance.deleteMany({ where: { tenantId } });
          await tx.dailyAttendanceSession.deleteMany({ where: { tenantId } });
          await tx.staffAttendance.deleteMany({ where: { tenantId } });
          await tx.studentLeaveRequest.deleteMany({ where: { tenantId } });
          await tx.attendanceCorrectionRequest.deleteMany({ where: { tenantId } });
          await tx.studentMarkEntry.deleteMany({ where: { tenantId } });
          await tx.studentReportCard.deleteMany({ where: { tenantId } });
          await tx.exam.deleteMany({ where: { tenantId } });
          await tx.examCycle.deleteMany({ where: { tenantId } });
          await tx.timetable.deleteMany({ where: { tenantId } });
          await tx.admissionApplication.deleteMany({ where: { tenantId } });
          await tx.enquiry.deleteMany({ where: { tenantId } });
          await tx.guardian.deleteMany({ where: { tenantId } });
          await tx.student.deleteMany({ where: { tenantId } });
          await tx.section.deleteMany({ where: { class: { tenantId } } });
          await tx.class.deleteMany({ where: { tenantId } });
          await tx.subject.deleteMany({ where: { tenantId } });
          await tx.academicSession.deleteMany({ where: { tenantId } });
        });
        delete settings.feesErp;
        delete settings.transportErp;
        delete settings.academicsErp;
        delete settings.workspaceErp;
        delete settings.gatePassErp;
        purged = true;
      }

      await this.prisma.tenant.update({
        where: { id: tenantId },
        data: {
          systemSettings: {
            ...settings,
            dedicatedDb: {
              ...prev,
              enabled: true,
              schemaInitialized: true,
              lastSyncedAt: new Date().toISOString(),
              lastTransferSummary: summary,
              platformDataPurged: purged,
            },
          } as unknown as Prisma.InputJsonValue,
        },
      });

      await this.prisma.invalidateTenantClient(tenantId);

      return {
        success: true,
        summary,
        purged,
        message: purged
          ? `Moved ${students.length} students, ${classes.length} classes & ${enquiries.length} enquiries to Dedicated Neon DB and cleared operational data from Platform DB.`
          : `Transferred ${students.length} students, ${classes.length} classes, ${enquiries.length} enquiries & ${memberships.length} staff accounts to Dedicated Neon DB.`,
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      throw new BadRequestException(
        `Data transfer failed (ensure Initialize Tables ran first): ${msg}`
      );
    } finally {
      await dest.$disconnect().catch(() => {});
    }
  }
}
