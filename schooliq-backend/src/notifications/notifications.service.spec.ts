import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { EmailNotificationService } from './email-notification.service.js';
import { EmailProviderService } from './email-provider.service.js';
import { renderNotificationEmail } from './email-templates.util.js';
import { SchoolsService } from '../schools/schools.service.js';
import { PLATFORM_MODULE_CATALOG } from '../common/moduleCatalog.js';

function createInMemoryPrismaMock() {
  const events: any[] = [];
  const recipients: any[] = [];
  const logs: any[] = [];
  const preferences: any[] = [];
  const tenants: any[] = [
    {
      id: 'tenant-1',
      schoolCode: 'DPS01',
      name: 'Delhi Public Academy',
      contactEmail: 'admin@dps01.edu.in',
      principalEmail: 'principal@dps01.edu.in',
      principalName: 'Dr. Sharma',
      status: 'ACTIVE',
    },
    {
      id: 'tenant-2',
      schoolCode: 'KV02',
      name: 'Kendriya Academy',
      contactEmail: 'admin@kv02.edu.in',
      principalEmail: 'principal@kv02.edu.in',
      principalName: 'Mrs. Rao',
      status: 'ACTIVE',
    },
  ];
  const memberships: any[] = [
    {
      tenantId: 'tenant-1',
      role: 'PRINCIPAL',
      isActive: true,
      user: { email: 'principal@dps01.edu.in', name: 'Dr. Sharma' },
    },
    {
      tenantId: 'tenant-1',
      role: 'VICE_PRINCIPAL',
      isActive: true,
      user: { email: 'vp@dps01.edu.in', name: 'Mr. Verma' },
    },
    {
      tenantId: 'tenant-2',
      role: 'PRINCIPAL',
      isActive: true,
      user: { email: 'principal@kv02.edu.in', name: 'Mrs. Rao' },
    },
  ];

  let seq = 1;
  const nextId = (prefix: string) => `${prefix}-${seq++}`;

  const matchesWhere = (row: any, where: any): boolean => {
    if (!where) return true;
    for (const [k, v] of Object.entries(where)) {
      if (v === undefined) continue;
      if (k === 'status' && typeof v === 'object' && v !== null && 'in' in (v as any)) {
        if (!(v as any).in.includes(row[k])) return false;
      } else if (k === 'nextRetryAt' && typeof v === 'object' && v !== null && 'lte' in (v as any)) {
        if (!row.nextRetryAt || new Date(row.nextRetryAt) > new Date((v as any).lte)) return false;
      } else if (k === 'OR' && Array.isArray(v)) {
        continue;
      } else if (k === 'event') {
        continue;
      } else if (row[k] !== v) {
        return false;
      }
    }
    return true;
  };

  return {
    _state: { events, recipients, logs, preferences },
    tenant: {
      findUnique: vi.fn(async ({ where }: any) => {
        return tenants.find((t) => t.id === where.id) || null;
      }),
    },
    tenantMembership: {
      findMany: vi.fn(async ({ where }: any) => {
        return memberships.filter((m) => {
          if (where.role === 'PLATFORM_SUPER_ADMIN') return m.role === 'PLATFORM_SUPER_ADMIN';
          if (where.tenantId && m.tenantId !== where.tenantId) return false;
          if (where.isActive !== undefined && m.isActive !== where.isActive) return false;
          if (where.role?.in && !where.role.in.includes(m.role)) return false;
          return true;
        });
      }),
    },
    notificationPreference: {
      findUnique: vi.fn(async ({ where }: any) => {
        const key = where.scopeKey_category_eventKey;
        return (
          preferences.find(
            (p) =>
              p.scopeKey === key.scopeKey &&
              p.category === key.category &&
              p.eventKey === key.eventKey
          ) || null
        );
      }),
      findMany: vi.fn(async ({ where }: any) => {
        return preferences.filter((p) => matchesWhere(p, where));
      }),
      upsert: vi.fn(async ({ where, update, create }: any) => {
        const key = where.scopeKey_category_eventKey;
        const idx = preferences.findIndex(
          (p) =>
            p.scopeKey === key.scopeKey &&
            p.category === key.category &&
            p.eventKey === key.eventKey
        );
        if (idx >= 0) {
          preferences[idx] = { ...preferences[idx], ...update, updatedAt: new Date() };
          return preferences[idx];
        }
        const row = { id: nextId('pref'), ...create, createdAt: new Date(), updatedAt: new Date() };
        preferences.push(row);
        return row;
      }),
    },
    notificationEvent: {
      findUnique: vi.fn(async ({ where }: any) => {
        if (where.idempotencyKey) {
          return events.find((e) => e.idempotencyKey === where.idempotencyKey) || null;
        }
        return events.find((e) => e.id === where.id) || null;
      }),
      create: vi.fn(async ({ data }: any) => {
        if (events.some((e) => e.idempotencyKey === data.idempotencyKey)) {
          const err: any = new Error('Unique constraint');
          err.code = 'P2002';
          throw err;
        }
        const eventId = nextId('evt');
        const evt = {
          id: eventId,
          ...data,
          recipients: undefined,
          deliveryLogs: undefined,
          createdAt: new Date(),
        };
        events.push(evt);

        const createdLogs: any[] = [];
        for (const r of data.recipients?.create || []) {
          recipients.push({ id: nextId('rec'), eventId, ...r, createdAt: new Date() });
        }
        for (const l of data.deliveryLogs?.create || []) {
          const logRow = {
            id: nextId('log'),
            eventId,
            ...l,
            retryCount: l.retryCount ?? 0,
            maxRetries: l.maxRetries ?? 3,
            provider: 'RESEND',
            providerMessageId: null,
            nextRetryAt: null,
            sentAt: null,
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          logs.push(logRow);
          createdLogs.push(logRow);
        }
        return { ...evt, deliveryLogs: createdLogs };
      }),
      update: vi.fn(async ({ where, data }: any) => {
        const idx = events.findIndex((e) => e.id === where.id);
        if (idx >= 0) {
          events[idx] = { ...events[idx], ...data };
          return events[idx];
        }
        return null;
      }),
    },
    emailDeliveryLog: {
      findMany: vi.fn(async ({ where }: any) => {
        return logs
          .filter((l) => matchesWhere(l, where))
          .map((l) => {
            const evt = events.find((e) => e.id === l.eventId) || {};
            const tenant = tenants.find((t) => t.id === l.tenantId) || null;
            return {
              ...l,
              tenant: tenant ? { name: tenant.name, schoolCode: tenant.schoolCode } : null,
              event: {
                eventKey: evt.eventKey,
                category: evt.category,
                title: evt.title,
                actorEmail: evt.actorEmail,
                actorName: evt.actorName,
              },
            };
          });
      }),
      findUnique: vi.fn(async ({ where }: any) => {
        return logs.find((l) => l.id === where.id) || null;
      }),
      count: vi.fn(async ({ where }: any) => {
        return logs.filter((l) => matchesWhere(l, where)).length;
      }),
      update: vi.fn(async ({ where, data }: any) => {
        const idx = logs.findIndex((l) => l.id === where.id);
        if (idx >= 0) {
          logs[idx] = { ...logs[idx], ...data, updatedAt: new Date() };
          return logs[idx];
        }
        return null;
      }),
    },
  };
}

describe('Centralized A-Z EmailNotificationService', () => {
  const origMaster = process.env.MASTER_ADMIN_EMAIL;
  const origSupport = process.env.SUPPORT_ALERT_EMAIL;

  beforeEach(() => {
    process.env.MASTER_ADMIN_EMAIL = 'master@anvayrobo.com';
    process.env.SUPPORT_ALERT_EMAIL = 'support@anvayrobo.com';
  });

  afterEach(() => {
    vi.restoreAllMocks();
    if (origMaster === undefined) delete process.env.MASTER_ADMIN_EMAIL;
    else process.env.MASTER_ADMIN_EMAIL = origMaster;
    if (origSupport === undefined) delete process.env.SUPPORT_ALERT_EMAIL;
    else process.env.SUPPORT_ALERT_EMAIL = origSupport;
  });

  it('delivers MODULE_ALLOCATION_CHANGED emails to both Platform Admin and School Admin with highlights', async () => {
    const prisma = createInMemoryPrismaMock();
    const sendSpy = vi.fn(async () => ({
      success: true,
      provider: 'RESEND' as const,
      messageId: 're_msg_123',
      httpStatus: 200,
    }));
    const provider = { sendEmail: sendSpy } as unknown as EmailProviderService;
    const service = new EmailNotificationService(prisma as any, provider);

    const res = await service.emit({
      eventKey: 'MODULE_ALLOCATION_CHANGED',
      tenantId: 'tenant-1',
      idempotencyKey: 'mod-alloc-test-1',
      title: 'Module Allocation Updated for Delhi Public Academy',
      summary: 'Examinations module enabled; Transport disabled.',
      actorEmail: 'master@anvayrobo.com',
      actorName: 'Platform Super Admin',
      highlights: [
        { label: 'Added / Activated Modules', tone: 'success', items: ['Examination & Learning (EXAM)'] },
        { label: 'Deactivated / Removed Modules', tone: 'danger', items: ['Transport (TRN)'] },
      ],
      synchronous: true,
    });

    expect(res.queued).toBe(true);
    expect(prisma._state.events).toHaveLength(1);
    const recipients = prisma._state.logs.map((l) => l.recipientEmail);
    expect(recipients).toEqual(
      expect.arrayContaining([
        'support@anvayrobo.com',
        'master@anvayrobo.com',
        'principal@dps01.edu.in',
        'admin@dps01.edu.in',
        'vp@dps01.edu.in',
      ])
    );
    expect(recipients).not.toContain('principal@kv02.edu.in');
    expect(prisma._state.logs.every((l) => l.status === 'SENT')).toBe(true);
    expect(prisma._state.logs.every((l) => l.providerMessageId === 're_msg_123')).toBe(true);
    expect(sendSpy).toHaveBeenCalledTimes(5);
  });

  it('prevents duplicate notification dispatch when same idempotencyKey is emitted twice', async () => {
    const prisma = createInMemoryPrismaMock();
    const sendSpy = vi.fn(async () => ({
      success: true,
      provider: 'RESEND' as const,
      messageId: 're_once',
      httpStatus: 200,
    }));
    const service = new EmailNotificationService(prisma as any, { sendEmail: sendSpy } as any);

    const first = await service.emit({
      eventKey: 'EXAM_RESULTS_PUBLISHED',
      tenantId: 'tenant-1',
      idempotencyKey: 'pub-v1',
      title: 'Results Published',
      summary: 'Term 1 published',
      synchronous: true,
    });
    const second = await service.emit({
      eventKey: 'EXAM_RESULTS_PUBLISHED',
      tenantId: 'tenant-1',
      idempotencyKey: 'pub-v1',
      title: 'Results Published',
      summary: 'Term 1 published',
      synchronous: true,
    });

    expect(first.queued).toBe(true);
    expect(second.queued).toBe(false);
    expect(second.deduplicated).toBe(true);
    expect(prisma._state.events).toHaveLength(1);
  });

  it('schedules RETRYING with exponential backoff on Resend HTTP 500, marks FAILED after maxRetries, and does not throw', async () => {
    const prisma = createInMemoryPrismaMock();
    const sendSpy = vi.fn(async () => ({
      success: false,
      provider: 'RESEND' as const,
      error: 'Resend returned HTTP 500',
      httpStatus: 500,
      retryable: true,
    }));
    const service = new EmailNotificationService(prisma as any, { sendEmail: sendSpy } as any);

    const res = await service.emit({
      eventKey: 'STUDENT_DIRECT_ENROLLED',
      tenantId: 'tenant-1',
      idempotencyKey: 'stu-fail-test',
      title: 'Student Enrolled',
      summary: 'Aarav enrolled into Class 10-A',
      audiences: ['SCHOOL_ADMIN'],
      synchronous: true,
    });

    expect(res.queued).toBe(true);
    const log = prisma._state.logs[0];
    expect(log.status).toBe('RETRYING');
    expect(log.retryCount).toBe(1);
    expect(log.nextRetryAt).toBeInstanceOf(Date);
    expect(log.errorDetails).toContain('HTTP 500');

    // Simulate due retry attempts until maxRetries (3) is reached
    for (const row of prisma._state.logs) {
      row.nextRetryAt = new Date(Date.now() - 1000);
    }
    await service.processDueRetries();
    expect(prisma._state.logs[0].status).toBe('RETRYING');
    expect(prisma._state.logs[0].retryCount).toBe(2);

    for (const row of prisma._state.logs) {
      row.nextRetryAt = new Date(Date.now() - 1000);
    }
    await service.processDueRetries();
    expect(prisma._state.logs[0].status).toBe('FAILED');
    expect(prisma._state.logs[0].retryCount).toBe(3);
  });

  it('enforces cross-tenant isolation on delivery logs and retries', async () => {
    const prisma = createInMemoryPrismaMock();
    const sendSpy = vi.fn(async () => ({
      success: false,
      provider: 'RESEND' as const,
      error: 'Temporary failure',
      retryable: true,
    }));
    const service = new EmailNotificationService(prisma as any, { sendEmail: sendSpy } as any);

    await service.emit({
      eventKey: 'EXAM_CREATED',
      tenantId: 'tenant-1',
      idempotencyKey: 'tenant1-exam',
      title: 'Unit Test 1',
      summary: 'Scheduled',
      audiences: ['SCHOOL_ADMIN'],
      synchronous: true,
    });

    const tenant2Logs = await service.listLogs('tenant-2', {});
    expect(tenant2Logs.items).toHaveLength(0);

    const tenant1LogId = prisma._state.logs[0].id;
    await expect(service.retryDeliveryLog(tenant1LogId, 'tenant-2')).rejects.toThrow(
      ForbiddenException
    );
  });

  it('respects optional preference disabling while refusing to disable mandatory security notifications', async () => {
    const prisma = createInMemoryPrismaMock();
    const sendSpy = vi.fn(async () => ({
      success: true,
      provider: 'RESEND' as const,
      messageId: 're_ok',
    }));
    const service = new EmailNotificationService(prisma as any, { sendEmail: sendSpy } as any);

    await expect(
      service.updatePreferences('tenant-1', 'user-1', {
        preferences: [{ category: 'USER_SECURITY', isEnabled: false }],
      })
    ).rejects.toThrow(BadRequestException);

    await service.updatePreferences('tenant-1', 'user-1', {
      preferences: [{ category: 'EXAMINATIONS', isEnabled: false }],
    });

    await service.emit({
      eventKey: 'EXAM_CREATED',
      tenantId: 'tenant-1',
      idempotencyKey: 'exam-muted',
      title: 'Muted Exam Event',
      summary: 'Should be skipped for tenant-1',
      audiences: ['SCHOOL_ADMIN'],
      synchronous: true,
    });

    expect(sendSpy).not.toHaveBeenCalled();
    expect(prisma._state.logs.every((l) => l.status === 'SKIPPED')).toBe(true);

    // Mandatory alert still dispatches even across categories
    await service.emit({
      eventKey: 'SECURITY_PASSWORD_RESET',
      tenantId: 'tenant-1',
      idempotencyKey: 'mandatory-pw-reset',
      title: 'Password Reset',
      summary: 'Admin reset password',
      audiences: ['SCHOOL_ADMIN'],
      synchronous: true,
    });

    expect(sendSpy).toHaveBeenCalled();
  });

  it('skips module notification when SchoolsService.updateModules receives unchanged module set', async () => {
    const emitMock = vi.fn(async () => ({ queued: true }));
    const moduleRows = PLATFORM_MODULE_CATALOG.slice(0, 3).map((m, idx) => ({
      id: `mod-${idx}`,
      key: m.key,
    }));

    const txMock: any = {
      module: {
        findMany: vi.fn(async () => moduleRows),
        createMany: vi.fn(async () => ({ count: 0 })),
        upsert: vi.fn(async () => ({})),
      },
      tenantModule: {
        deleteMany: vi.fn(async () => ({})),
        createMany: vi.fn(async () => ({})),
      },
      auditLog: { create: vi.fn(async () => ({})) },
      $executeRawUnsafe: vi.fn(async () => 0),
    };

    const prismaMock: any = {
      tenant: {
        findUnique: vi.fn(async () => ({
          id: 'tenant-1',
          schoolCode: 'DPS01',
          name: 'Delhi Public Academy',
          dedicatedTableName: 'school_data.dps01',
          modules: [{ module: { key: moduleRows[0].key } }],
        })),
      },
      $transaction: vi.fn(async (cb: any) => cb(txMock)),
    };

    const schoolsService = new SchoolsService(prismaMock, { emit: emitMock } as any);

    // 1. Unchanged save -> ZERO email
    await schoolsService.updateModules('tenant-1', [moduleRows[0].key]);
    expect(emitMock).not.toHaveBeenCalled();

    // 2. Changed save (adds module 1, removes module 0) -> emits notification
    await schoolsService.updateModules('tenant-1', [moduleRows[1].key]);
    expect(emitMock).toHaveBeenCalledTimes(1);
    expect(emitMock).toHaveBeenCalledWith(
      expect.objectContaining({
        eventKey: 'MODULE_ALLOCATION_CHANGED',
        tenantId: 'tenant-1',
      })
    );
  });

  it('renders XSS-safe HTML templates with branding, event metadata, and preferences footer', () => {
    const rendered = renderNotificationEmail({
      templateKey: 'moduleAllocation',
      eventKey: 'MODULE_ALLOCATION_CHANGED',
      audience: 'SCHOOL_ADMIN',
      title: 'Modules <script>alert(1)</script> Updated',
      summary: 'Examinations added cleanly.',
      schoolName: 'Delhi Public Academy',
      schoolCode: 'DPS01',
      actorName: 'Admin',
      actorEmail: 'admin@anvayrobo.com',
      timestampIso: '2026-12-08T10:00:00.000Z',
      highlights: [{ label: 'Added', tone: 'success', items: ['Examinations'] }],
    });

    expect(rendered.subject).toContain('[Delhi Public Academy]');
    expect(rendered.html).not.toContain('<script>');
    expect(rendered.html).toContain('&lt;script&gt;');
    expect(rendered.html).toContain('/settings/notifications');
    expect(rendered.html).toContain('ANVAYROBO');
  });
});
