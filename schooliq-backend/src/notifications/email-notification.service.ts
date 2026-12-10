import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import type {
  EmailDeliveryStatus,
  NotificationAudience,
  NotificationCategory,
  NotificationEventStatus,
  Prisma,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { getMasterAdminConfig, getSupportAlertEmail } from '../config/env.validation.js';
import { EmailProviderService } from './email-provider.service.js';
import {
  NOTIFICATION_CATEGORY_META,
  NOTIFICATION_EVENT_CATALOG,
  isCategoryMandatory,
} from './notification-catalog.js';
import { renderNotificationEmail } from './email-templates.util.js';

export interface NotificationExtraRecipient {
  audience: NotificationAudience;
  email: string;
  name?: string | null;
  roleLabel?: string | null;
}

export interface EmitNotificationInput {
  eventKey: string;
  tenantId?: string | null;
  idempotencyKey?: string;
  title: string;
  summary: string;
  actorUserId?: string | null;
  actorEmail?: string | null;
  actorName?: string | null;
  audiences?: NotificationAudience[];
  extraRecipients?: NotificationExtraRecipient[];
  details?: Array<{ label: string; value: string }>;
  highlights?: Array<{
    label: string;
    tone?: 'success' | 'danger' | 'info' | 'warning';
    items: string[];
  }>;
  ctaLabel?: string;
  ctaPath?: string;
  replyTo?: string;
  payloadJson?: Record<string, unknown>;
  /** When true, awaits immediate provider dispatch (used for tests or explicit test-send). */
  synchronous?: boolean;
}

export interface EmitNotificationResult {
  queued: boolean;
  deduplicated?: boolean;
  eventId?: string;
  logIds?: string[];
}

const RETRY_BACKOFF_MS = [60_000, 300_000, 900_000];
const SIMPLE_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeEmailList(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const valid: string[] = [];
  for (const item of raw) {
    const clean = String(item || '').trim().toLowerCase();
    if (!clean) continue;
    if (!SIMPLE_EMAIL_REGEX.test(clean)) {
      throw new BadRequestException(`Invalid email address "${clean}".`);
    }
    if (!seen.has(clean)) {
      seen.add(clean);
      valid.push(clean);
    }
  }
  return valid;
}

@Injectable()
export class EmailNotificationService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(EmailNotificationService.name);
  private retryTimer: NodeJS.Timeout | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly emailProvider: EmailProviderService
  ) {}

  onModuleInit() {
    if (process.env.NODE_ENV !== 'test') {
      this.retryTimer = setInterval(() => {
        void this.processDueRetries().catch((err) => {
          this.logger.warn(
            `Background retry sweep failed: ${err instanceof Error ? err.message : String(err)}`
          );
        });
      }, 60_000);
      if (typeof this.retryTimer.unref === 'function') {
        this.retryTimer.unref();
      }
    }
  }

  onModuleDestroy() {
    if (this.retryTimer) {
      clearInterval(this.retryTimer);
      this.retryTimer = null;
    }
  }

  /**
   * Central non-blocking event entry point.
   * Never throws or rolls back caller transactions on persistence or delivery failure.
   */
  async emit(input: EmitNotificationInput): Promise<EmitNotificationResult> {
    try {
      const catalogItem = NOTIFICATION_EVENT_CATALOG[input.eventKey];
      const category: NotificationCategory =
        catalogItem?.category || 'GENERAL_ADMIN';
      const templateKey = catalogItem?.templateKey || 'generalActivity';
      const isMandatory =
        Boolean(catalogItem?.isMandatory) || isCategoryMandatory(category);
      const audiences: NotificationAudience[] =
        input.audiences && input.audiences.length > 0
          ? input.audiences
          : catalogItem?.defaultAudiences || ['PLATFORM_ADMIN'];

      const idempotencyKey =
        input.idempotencyKey ||
        `${input.eventKey}:${input.tenantId || 'PLATFORM'}:${Date.now()}:${Math.random().toString(36).slice(2, 8)}`;

      const existingEvent = await this.prisma.notificationEvent.findUnique({
        where: { idempotencyKey },
        select: { id: true },
      });
      if (existingEvent) {
        return {
          queued: false,
          deduplicated: true,
          eventId: existingEvent.id,
        };
      }

      let tenantInfo: {
        id: string;
        name: string;
        schoolCode: string;
        contactEmail: string;
        principalEmail: string | null;
        principalName: string | null;
      } | null = null;

      if (input.tenantId) {
        tenantInfo = await this.prisma.tenant.findUnique({
          where: { id: input.tenantId },
          select: {
            id: true,
            name: true,
            schoolCode: true,
            contactEmail: true,
            principalEmail: true,
            principalName: true,
          },
        });
      }

      const [platformPref, schoolPref] = await Promise.all([
        this.resolvePreference('PLATFORM', category, input.eventKey),
        input.tenantId
          ? this.resolvePreference(input.tenantId, category, input.eventKey)
          : Promise.resolve(null),
      ]);

      const resolvedRecipients = await this.resolveRecipients({
        audiences,
        tenantInfo,
        extraRecipients: input.extraRecipients || [],
        platformCustomRecipients: platformPref?.customRecipients || [],
        schoolCustomRecipients: schoolPref?.customRecipients || [],
      });

      const created = await this.createEventAndLogs({
        input,
        idempotencyKey,
        category,
        templateKey,
        isMandatory,
        tenantInfo,
        platformEnabled: platformPref ? platformPref.isEnabled : true,
        schoolEnabled: schoolPref ? schoolPref.isEnabled : true,
        recipients: resolvedRecipients,
      });

      if (!created) {
        return { queued: false, deduplicated: true };
      }

      if (created.queuedLogIds.length === 0) {
        return {
          queued: false,
          eventId: created.eventId,
          logIds: created.allLogIds,
        };
      }

      if (input.synchronous) {
        await this.processEventQueue(created.eventId);
      } else {
        setImmediate(() => {
          void this.processEventQueue(created.eventId).catch((err) => {
            this.logger.warn(
              `Async notification queue failed for event ${created.eventId}: ${
                err instanceof Error ? err.message : String(err)
              }`
            );
          });
        });
      }

      return {
        queued: true,
        eventId: created.eventId,
        logIds: created.allLogIds,
      };
    } catch (error: unknown) {
      // Idempotency race safeguard (P2002)
      const code = (error as { code?: string })?.code;
      if (code === 'P2002') {
        return { queued: false, deduplicated: true };
      }
      this.logger.error(
        `Notification emit error (${input.eventKey}): ${
          error instanceof Error ? error.message : String(error)
        }`
      );
      return { queued: false };
    }
  }

  private async resolvePreference(
    scopeKey: string,
    category: NotificationCategory,
    eventKey: string
  ) {
    const specific = await this.prisma.notificationPreference.findUnique({
      where: {
        scopeKey_category_eventKey: { scopeKey, category, eventKey },
      },
    });
    if (specific) return specific;

    return this.prisma.notificationPreference.findUnique({
      where: {
        scopeKey_category_eventKey: { scopeKey, category, eventKey: '*' },
      },
    });
  }

  private async resolveRecipients(params: {
    audiences: NotificationAudience[];
    tenantInfo: {
      id: string;
      name: string;
      schoolCode: string;
      contactEmail: string;
      principalEmail: string | null;
      principalName: string | null;
    } | null;
    extraRecipients: NotificationExtraRecipient[];
    platformCustomRecipients: string[];
    schoolCustomRecipients: string[];
  }): Promise<NotificationExtraRecipient[]> {
    const audienceSet = new Set(params.audiences);
    const dedup = new Map<string, NotificationExtraRecipient>();

    const addRecipient = (rec: NotificationExtraRecipient) => {
      const cleanEmail = (rec.email || '').trim().toLowerCase();
      if (!cleanEmail || !SIMPLE_EMAIL_REGEX.test(cleanEmail)) return;
      if (!dedup.has(cleanEmail)) {
        dedup.set(cleanEmail, {
          ...rec,
          email: cleanEmail,
        });
      }
    };

    if (audienceSet.has('PLATFORM_ADMIN')) {
      const supportEmail = getSupportAlertEmail();
      if (supportEmail) {
        addRecipient({
          audience: 'PLATFORM_ADMIN',
          email: supportEmail,
          name: 'Platform Support Admin',
          roleLabel: 'PLATFORM_SUPPORT',
        });
      }

      const masterEmail = getMasterAdminConfig().email;
      if (masterEmail) {
        addRecipient({
          audience: 'PLATFORM_ADMIN',
          email: masterEmail,
          name: 'Platform Super Admin',
          roleLabel: 'PLATFORM_SUPER_ADMIN',
        });
      }

      const dbSuperAdmins = await this.prisma.tenantMembership.findMany({
        where: { role: 'PLATFORM_SUPER_ADMIN', isActive: true },
        select: { user: { select: { email: true, name: true } } },
      });
      for (const m of dbSuperAdmins) {
        if (m.user?.email) {
          addRecipient({
            audience: 'PLATFORM_ADMIN',
            email: m.user.email,
            name: m.user.name,
            roleLabel: 'PLATFORM_SUPER_ADMIN',
          });
        }
      }

      for (const custom of params.platformCustomRecipients) {
        addRecipient({
          audience: 'PLATFORM_ADMIN',
          email: custom,
          name: 'Platform Alert Subscriber',
          roleLabel: 'CUSTOM_PLATFORM_RECIPIENT',
        });
      }
    }

    if (audienceSet.has('SCHOOL_ADMIN') && params.tenantInfo) {
      if (params.tenantInfo.principalEmail) {
        addRecipient({
          audience: 'SCHOOL_ADMIN',
          email: params.tenantInfo.principalEmail,
          name: params.tenantInfo.principalName || 'School Principal',
          roleLabel: 'PRINCIPAL',
        });
      }

      if (params.tenantInfo.contactEmail) {
        addRecipient({
          audience: 'SCHOOL_ADMIN',
          email: params.tenantInfo.contactEmail,
          name: params.tenantInfo.name,
          roleLabel: 'SCHOOL_CONTACT',
        });
      }

      const schoolAdmins = await this.prisma.tenantMembership.findMany({
        where: {
          tenantId: params.tenantInfo.id,
          isActive: true,
          role: { in: ['PRINCIPAL', 'VICE_PRINCIPAL'] },
        },
        select: {
          role: true,
          user: { select: { email: true, name: true } },
        },
      });

      for (const m of schoolAdmins) {
        if (m.user?.email) {
          addRecipient({
            audience: 'SCHOOL_ADMIN',
            email: m.user.email,
            name: m.user.name,
            roleLabel: m.role,
          });
        }
      }

      for (const custom of params.schoolCustomRecipients) {
        addRecipient({
          audience: 'SCHOOL_ADMIN',
          email: custom,
          name: `${params.tenantInfo.name} Notification Contact`,
          roleLabel: 'CUSTOM_SCHOOL_RECIPIENT',
        });
      }
    }

    for (const extra of params.extraRecipients) {
      if (audienceSet.has(extra.audience)) {
        addRecipient(extra);
      }
    }

    return Array.from(dedup.values());
  }

  private async createEventAndLogs(params: {
    input: EmitNotificationInput;
    idempotencyKey: string;
    category: NotificationCategory;
    templateKey: string;
    isMandatory: boolean;
    tenantInfo: { id: string; name: string; schoolCode: string } | null;
    platformEnabled: boolean;
    schoolEnabled: boolean;
    recipients: NotificationExtraRecipient[];
  }): Promise<{ eventId: string; queuedLogIds: string[]; allLogIds: string[] } | null> {
    const timestampIso = new Date().toISOString();

    const shouldSkipForAudience = (audience: NotificationAudience): boolean => {
      if (params.isMandatory) return false;
      if (audience === 'PLATFORM_ADMIN') return !params.platformEnabled;
      if (audience === 'SCHOOL_ADMIN') return !params.schoolEnabled;
      return false;
    };

    const recipientCreates: Prisma.NotificationRecipientCreateWithoutEventInput[] = [];
    const logCreates: Array<{
      recipientEmail: string;
      recipientName: string | null;
      recipientAudience: NotificationAudience;
      subject: string;
      templateKey: string;
      htmlSnapshot: string;
      status: EmailDeliveryStatus;
      errorDetails: string | null;
    }> = [];

    for (const rec of params.recipients) {
      const skipped = shouldSkipForAudience(rec.audience);
      const rendered = renderNotificationEmail({
        templateKey: params.templateKey,
        eventKey: params.input.eventKey,
        audience: rec.audience,
        title: params.input.title,
        summary: params.input.summary,
        schoolName: params.tenantInfo?.name || null,
        schoolCode: params.tenantInfo?.schoolCode || null,
        actorName: params.input.actorName,
        actorEmail: params.input.actorEmail,
        timestampIso,
        details: params.input.details,
        highlights: params.input.highlights,
        ctaLabel: params.input.ctaLabel,
        ctaPath: params.input.ctaPath,
      });

      const status: EmailDeliveryStatus = skipped ? 'SKIPPED' : 'QUEUED';
      recipientCreates.push({
        audience: rec.audience,
        email: rec.email,
        name: rec.name || null,
        roleLabel: rec.roleLabel || null,
        status,
      });

      logCreates.push({
        recipientEmail: rec.email,
        recipientName: rec.name || null,
        recipientAudience: rec.audience,
        subject: rendered.subject,
        templateKey: params.templateKey,
        htmlSnapshot: rendered.html,
        status,
        errorDetails: skipped ? 'Muted by notification preferences' : null,
      });
    }

    const allSkipped =
      logCreates.length === 0 || logCreates.every((l) => l.status === 'SKIPPED');

    const event = await this.prisma.notificationEvent.create({
      data: {
        eventKey: params.input.eventKey,
        category: params.category,
        tenantId: params.input.tenantId || null,
        idempotencyKey: params.idempotencyKey,
        actorUserId: params.input.actorUserId || null,
        actorEmail: params.input.actorEmail || null,
        actorName: params.input.actorName || null,
        title: params.input.title,
        summary: params.input.summary,
        payloadJson: (params.input.payloadJson || {}) as Prisma.InputJsonValue,
        status: allSkipped ? 'SKIPPED' : 'PENDING',
        totalRecipients: logCreates.length,
        processedAt: allSkipped ? new Date() : null,
        recipients: { create: recipientCreates },
        deliveryLogs: {
          create: logCreates.map((l) => ({
            tenantId: params.input.tenantId || null,
            recipientEmail: l.recipientEmail,
            recipientName: l.recipientName,
            recipientAudience: l.recipientAudience,
            subject: l.subject,
            templateKey: l.templateKey,
            htmlSnapshot: l.htmlSnapshot,
            status: l.status,
            errorDetails: l.errorDetails,
          })),
        },
      },
      include: {
        deliveryLogs: {
          select: { id: true, status: true },
        },
      },
    });

    return {
      eventId: event.id,
      queuedLogIds: event.deliveryLogs
        .filter((l) => l.status === 'QUEUED')
        .map((l) => l.id),
      allLogIds: event.deliveryLogs.map((l) => l.id),
    };
  }

  async processEventQueue(eventId: string): Promise<void> {
    const logs = await this.prisma.emailDeliveryLog.findMany({
      where: {
        eventId,
        status: { in: ['QUEUED', 'RETRYING'] },
      },
    });

    if (logs.length === 0) return;

    await this.prisma.notificationEvent.update({
      where: { id: eventId },
      data: { status: 'PROCESSING' },
    });

    for (const log of logs) {
      await this.dispatchSingleLog(log.id);
    }

    await this.refreshEventStatus(eventId);
  }

  async processDueRetries(): Promise<number> {
    const dueLogs = await this.prisma.emailDeliveryLog.findMany({
      where: {
        status: 'RETRYING',
        nextRetryAt: { lte: new Date() },
      },
      take: 25,
      orderBy: { nextRetryAt: 'asc' },
    });

    const touchedEvents = new Set<string>();
    for (const log of dueLogs) {
      await this.dispatchSingleLog(log.id);
      touchedEvents.add(log.eventId);
    }

    for (const eventId of touchedEvents) {
      await this.refreshEventStatus(eventId);
    }

    return dueLogs.length;
  }

  private async dispatchSingleLog(logId: string): Promise<EmailDeliveryStatus> {
    const log = await this.prisma.emailDeliveryLog.findUnique({
      where: { id: logId },
    });
    if (!log) return 'FAILED';

    const result = await this.emailProvider.sendEmail({
      to: log.recipientEmail,
      subject: log.subject,
      html: log.htmlSnapshot || `<p>${log.subject}</p>`,
    });

    if (result.success) {
      await this.prisma.emailDeliveryLog.update({
        where: { id: log.id },
        data: {
          status: 'SENT',
          providerMessageId: result.messageId || null,
          errorDetails: null,
          nextRetryAt: null,
          sentAt: new Date(),
        },
      });
      return 'SENT';
    }

    const nextRetryCount = log.retryCount + 1;
    const canRetry =
      result.retryable !== false && nextRetryCount < log.maxRetries;
    const delayMs =
      RETRY_BACKOFF_MS[Math.min(nextRetryCount - 1, RETRY_BACKOFF_MS.length - 1)];

    const nextStatus: EmailDeliveryStatus = canRetry ? 'RETRYING' : 'FAILED';
    await this.prisma.emailDeliveryLog.update({
      where: { id: log.id },
      data: {
        status: nextStatus,
        retryCount: nextRetryCount,
        nextRetryAt: canRetry ? new Date(Date.now() + delayMs) : null,
        errorDetails: result.error || 'Delivery failed',
      },
    });

    return nextStatus;
  }

  private async refreshEventStatus(eventId: string): Promise<void> {
    const logs = await this.prisma.emailDeliveryLog.findMany({
      where: { eventId },
      select: { status: true },
    });

    const sentCount = logs.filter((l) => l.status === 'SENT').length;
    const failedCount = logs.filter((l) => l.status === 'FAILED').length;
    const activeCount = logs.filter(
      (l) => l.status === 'QUEUED' || l.status === 'RETRYING'
    ).length;

    let status: NotificationEventStatus = 'COMPLETED';
    if (activeCount > 0) {
      status = 'PROCESSING';
    } else if (logs.every((l) => l.status === 'SKIPPED')) {
      status = 'SKIPPED';
    } else if (failedCount > 0 && sentCount > 0) {
      status = 'PARTIAL';
    } else if (failedCount > 0 && sentCount === 0) {
      status = 'FAILED';
    }

    await this.prisma.notificationEvent.update({
      where: { id: eventId },
      data: {
        status,
        sentCount,
        failedCount,
        processedAt: activeCount === 0 ? new Date() : null,
      },
    });
  }

  async retryDeliveryLog(logId: string, scopeTenantId: string | null) {
    const log = await this.prisma.emailDeliveryLog.findUnique({
      where: { id: logId },
    });

    if (!log) {
      throw new NotFoundException('Email delivery log entry not found.');
    }

    if (scopeTenantId !== null && log.tenantId !== scopeTenantId) {
      throw new ForbiddenException(
        'Cross-tenant access denied for this notification log.'
      );
    }

    if (log.status === 'SENT') {
      return {
        success: true,
        alreadySent: true,
        log,
      };
    }

    await this.dispatchSingleLog(log.id);
    await this.refreshEventStatus(log.eventId);

    const updated = await this.prisma.emailDeliveryLog.findUnique({
      where: { id: log.id },
    });

    return {
      success: updated?.status === 'SENT',
      log: updated,
    };
  }

  async getPreferences(scopeTenantId: string | null) {
    const scopeKey = scopeTenantId || 'PLATFORM';
    const existingRows = await this.prisma.notificationPreference.findMany({
      where: { scopeKey, eventKey: '*' },
    });

    const rowMap = new Map(existingRows.map((r) => [r.category, r]));

    const categories = NOTIFICATION_CATEGORY_META.filter((meta) =>
      scopeTenantId ? meta.supportsSchoolConfig : meta.supportsPlatformConfig
    ).map((meta) => {
      const stored = rowMap.get(meta.category);
      return {
        category: meta.category,
        label: meta.label,
        description: meta.description,
        isMandatory: meta.isMandatory,
        isEnabled: meta.isMandatory ? true : (stored?.isEnabled ?? true),
        customRecipients: stored?.customRecipients ?? [],
        updatedAt: stored?.updatedAt || null,
      };
    });

    return {
      success: true,
      scope: scopeTenantId ? 'SCHOOL' : 'PLATFORM',
      tenantId: scopeTenantId,
      categories,
    };
  }

  async updatePreferences(
    scopeTenantId: string | null,
    actorUserId: string | undefined,
    body: {
      preferences?: Array<{
        category: NotificationCategory;
        isEnabled?: boolean;
        customRecipients?: string[];
      }>;
    }
  ) {
    const items = Array.isArray(body?.preferences) ? body.preferences : [];
    if (items.length === 0) {
      throw new BadRequestException('At least one preference entry is required.');
    }

    const scopeKey = scopeTenantId || 'PLATFORM';

    for (const item of items) {
      const validMeta = NOTIFICATION_CATEGORY_META.find(
        (m) => m.category === item.category
      );
      if (!validMeta) {
        throw new BadRequestException(
          `Unknown notification category "${String(item.category)}".`
        );
      }

      if (validMeta.isMandatory && item.isEnabled === false) {
        throw new BadRequestException(
          `Category "${validMeta.label}" is security/account critical and cannot be disabled.`
        );
      }

      const customRecipients =
        item.customRecipients !== undefined
          ? normalizeEmailList(item.customRecipients)
          : undefined;

      await this.prisma.notificationPreference.upsert({
        where: {
          scopeKey_category_eventKey: {
            scopeKey,
            category: item.category,
            eventKey: '*',
          },
        },
        update: {
          isMandatory: validMeta.isMandatory,
          isEnabled: validMeta.isMandatory ? true : (item.isEnabled ?? true),
          ...(customRecipients !== undefined ? { customRecipients } : {}),
          updatedByUserId: actorUserId || null,
        },
        create: {
          scopeKey,
          tenantId: scopeTenantId,
          category: item.category,
          eventKey: '*',
          isMandatory: validMeta.isMandatory,
          isEnabled: validMeta.isMandatory ? true : (item.isEnabled ?? true),
          customRecipients: customRecipients ?? [],
          updatedByUserId: actorUserId || null,
        },
      });
    }

    return this.getPreferences(scopeTenantId);
  }

  async listLogs(
    scopeTenantId: string | null,
    query: {
      page?: number | string;
      limit?: number | string;
      status?: string;
      category?: string;
      search?: string;
      tenantId?: string;
    }
  ) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 25));
    const skip = (page - 1) * limit;

    const where: Prisma.EmailDeliveryLogWhereInput = {};

    if (scopeTenantId !== null) {
      where.tenantId = scopeTenantId;
    } else if (query.tenantId && query.tenantId.trim()) {
      where.tenantId = query.tenantId.trim();
    }

    if (query.status && query.status !== 'ALL') {
      where.status = query.status.trim().toUpperCase() as EmailDeliveryStatus;
    }

    if (query.category && query.category !== 'ALL') {
      where.event = {
        category: query.category.trim().toUpperCase() as NotificationCategory,
      };
    }

    if (query.search && query.search.trim()) {
      const q = query.search.trim();
      where.OR = [
        { recipientEmail: { contains: q, mode: 'insensitive' } },
        { subject: { contains: q, mode: 'insensitive' } },
        { event: { title: { contains: q, mode: 'insensitive' } } },
        { event: { eventKey: { contains: q, mode: 'insensitive' } } },
      ];
    }

    const [total, logs, sentCount, failedCount, retryingCount] = await Promise.all([
      this.prisma.emailDeliveryLog.count({ where }),
      this.prisma.emailDeliveryLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          eventId: true,
          tenantId: true,
          recipientEmail: true,
          recipientName: true,
          recipientAudience: true,
          subject: true,
          templateKey: true,
          status: true,
          retryCount: true,
          maxRetries: true,
          nextRetryAt: true,
          provider: true,
          providerMessageId: true,
          errorDetails: true,
          sentAt: true,
          createdAt: true,
          tenant: { select: { name: true, schoolCode: true } },
          event: {
            select: {
              eventKey: true,
              category: true,
              title: true,
              actorEmail: true,
              actorName: true,
            },
          },
        },
      }),
      this.prisma.emailDeliveryLog.count({
        where: { ...where, status: 'SENT' },
      }),
      this.prisma.emailDeliveryLog.count({
        where: { ...where, status: 'FAILED' },
      }),
      this.prisma.emailDeliveryLog.count({
        where: { ...where, status: 'RETRYING' },
      }),
    ]);

    return {
      success: true,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      summary: {
        total,
        sentCount,
        failedCount,
        retryingCount,
      },
      items: logs.map((l) => ({
        id: l.id,
        eventId: l.eventId,
        eventKey: l.event.eventKey,
        category: l.event.category,
        eventTitle: l.event.title,
        actorEmail: l.event.actorEmail,
        actorName: l.event.actorName,
        tenantId: l.tenantId,
        schoolName: l.tenant?.name || 'ANVAYROBO Platform',
        schoolCode: l.tenant?.schoolCode || 'PLATFORM',
        recipientEmail: l.recipientEmail,
        recipientName: l.recipientName,
        recipientAudience: l.recipientAudience,
        subject: l.subject,
        status: l.status,
        retryCount: l.retryCount,
        maxRetries: l.maxRetries,
        nextRetryAt: l.nextRetryAt,
        provider: l.provider,
        providerMessageId: l.providerMessageId,
        errorDetails: l.errorDetails,
        sentAt: l.sentAt,
        createdAt: l.createdAt,
      })),
    };
  }

  async sendTestNotification(
    scopeTenantId: string | null,
    actor: { userId?: string; email?: string; name?: string },
    targetEmail?: string
  ) {
    const cleanTarget = (targetEmail || actor.email || '').trim().toLowerCase();
    if (!SIMPLE_EMAIL_REGEX.test(cleanTarget)) {
      throw new BadRequestException('A valid recipient email is required to send a test email.');
    }

    const result = await this.emit({
      eventKey: scopeTenantId ? 'SCHOOL_PROFILE_UPDATED' : 'MODULE_CHECK_FAILED',
      tenantId: scopeTenantId,
      idempotencyKey: `TEST_EMAIL:${scopeTenantId || 'PLATFORM'}:${cleanTarget}:${Date.now()}`,
      title: 'Notification System Verification Email',
      summary:
        'This is an automated test dispatch from the SchoolIQ Centralized A–Z Email Notification System confirming template rendering and Resend provider connectivity.',
      actorUserId: actor.userId,
      actorEmail: actor.email,
      actorName: actor.name,
      audiences: [scopeTenantId ? 'ACTOR_USER' : 'ACTOR_USER'],
      extraRecipients: [
        {
          audience: 'ACTOR_USER',
          email: cleanTarget,
          name: actor.name || 'Administrator',
          roleLabel: scopeTenantId ? 'SCHOOL_ADMIN' : 'PLATFORM_SUPER_ADMIN',
        },
      ],
      details: [
        { label: 'Verification Scope', value: scopeTenantId ? 'School Tenant' : 'Platform Admin' },
        { label: 'Target Address', value: cleanTarget },
      ],
      synchronous: true,
    });

    const latestLog = result.logIds?.[0]
      ? await this.prisma.emailDeliveryLog.findUnique({
          where: { id: result.logIds[0] },
          select: {
            id: true,
            status: true,
            providerMessageId: true,
            errorDetails: true,
            sentAt: true,
          },
        })
      : null;

    return {
      success: latestLog?.status === 'SENT',
      eventId: result.eventId,
      deliveryLog: latestLog,
    };
  }
}

