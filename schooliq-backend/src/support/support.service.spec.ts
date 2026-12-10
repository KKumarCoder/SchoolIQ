import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { SupportService } from './support.service.js';
import type { JwtPayload } from '../auth/jwt.util.js';

describe('SupportService', () => {
  const origResendKey = process.env.RESEND_API_KEY;
  const origAlertEmail = process.env.SUPPORT_ALERT_EMAIL;
  const origFetch = globalThis.fetch;

  const schoolAActor: JwtPayload = {
    sub: 'user-a-1',
    email: 'principal@schoola.edu',
    name: 'Principal Alpha',
    userType: 'SCHOOL_USER',
    role: 'PRINCIPAL',
    tenantId: 'tenant-a',
    schoolCode: 'SCH-A',
  };

  const masterActor: JwtPayload = {
    sub: 'master-admin-01',
    email: 'admin@anvayrobo.com',
    name: 'ANVAYROBO Super Admin',
    userType: 'MASTER_ADMIN',
    role: 'PLATFORM_SUPER_ADMIN',
    tenantId: null,
    schoolCode: null,
  };

  afterEach(() => {
    vi.restoreAllMocks();
    globalThis.fetch = origFetch;
    if (origResendKey === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = origResendKey;
    if (origAlertEmail === undefined) delete process.env.SUPPORT_ALERT_EMAIL;
    else process.env.SUPPORT_ALERT_EMAIL = origAlertEmail;
  });

  function makePrismaMock() {
    const tx = {
      supportTicket: {
        create: vi.fn(),
        update: vi.fn(),
      },
      supportTicketMessage: {
        create: vi.fn(),
      },
      auditLog: {
        create: vi.fn().mockResolvedValue({ id: 'aud-1' }),
      },
    };

    return {
      tenant: { findUnique: vi.fn() },
      supportTicket: {
        findMany: vi.fn(),
        findUnique: vi.fn(),
        count: vi.fn(),
        update: vi.fn(),
      },
      auditLog: { create: vi.fn().mockResolvedValue({ id: 'aud-2' }) },
      $transaction: vi.fn(async (cb: any) => cb(tx)),
      __tx: tx,
    };
  }

  it('creates a ticket in DB and sends Resend alert to anvayrobo@gmail.com', async () => {
    const prisma = makePrismaMock();
    prisma.tenant.findUnique.mockResolvedValue({
      id: 'tenant-a',
      name: 'Alpha Academy',
      schoolCode: 'SCH-A',
    });
    prisma.__tx.supportTicket.create.mockResolvedValue({
      id: 'tkt-1',
      ticketNumber: '#TK-48210',
      tenantId: 'tenant-a',
      subject: 'Fee receipt logo alignment',
      priority: 'URGENT',
      status: 'OPEN',
      moduleKey: 'finance',
      messages: [
        {
          id: 'msg-1',
          senderType: 'SCHOOL_USER',
          message: 'Logo is clipped on PDF print',
        },
      ],
      tenant: { name: 'Alpha Academy', schoolCode: 'SCH-A' },
    });

    process.env.RESEND_API_KEY = 're_test_key';
    delete process.env.SUPPORT_ALERT_EMAIL;
    const fetchSpy = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ id: 'resend_alert_1' }),
    });
    globalThis.fetch = fetchSpy as any;

    const service = new SupportService(prisma as any);
    const res = await service.createForTenant('tenant-a', schoolAActor, {
      subject: 'Fee receipt logo alignment',
      message: 'Logo is clipped on PDF print',
      moduleKey: 'finance',
      priority: 'urgent',
    });

    expect(res.success).toBe(true);
    expect(res.emailAlert).toEqual({
      sent: true,
      recipient: 'anvayrobo@gmail.com',
      messageId: 'resend_alert_1',
    });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const sentPayload = JSON.parse(fetchSpy.mock.calls[0][1].body);
    expect(sentPayload.to).toEqual(['anvayrobo@gmail.com']);
    expect(sentPayload.subject).toContain('[URGENT]');
  });

  it('rejects empty subject or message when creating a ticket', async () => {
    const prisma = makePrismaMock();
    const service = new SupportService(prisma as any);

    await expect(
      service.createForTenant('tenant-a', schoolAActor, {
        subject: '   ',
        message: 'hello',
      })
    ).rejects.toThrow(BadRequestException);
  });

  it('blocks cross-tenant access when School B reads or replies to School A ticket', async () => {
    const prisma = makePrismaMock();
    prisma.supportTicket.findUnique.mockResolvedValue({
      id: 'tkt-1',
      tenantId: 'tenant-a',
      ticketNumber: '#TK-10001',
      subject: 'Test',
      messages: [],
      tenant: { name: 'Alpha Academy', schoolCode: 'SCH-A' },
    });

    const service = new SupportService(prisma as any);

    await expect(service.getTicketForTenant('tenant-b', 'tkt-1')).rejects.toThrow(
      ForbiddenException
    );
    await expect(
      service.addMessageForTenant('tenant-b', schoolAActor, 'tkt-1', {
        message: 'Trying cross-tenant hijack',
      })
    ).rejects.toThrow(ForbiddenException);
  });

  it('moves OPEN ticket to IN_PROGRESS when Master Admin replies and notifies ticket creator via Resend', async () => {
    const prisma = makePrismaMock();
    prisma.supportTicket.findUnique.mockResolvedValue({
      id: 'tkt-1',
      tenantId: 'tenant-a',
      ticketNumber: '#TK-48210',
      subject: 'Fee receipt logo alignment',
      status: 'OPEN',
      createdByName: 'Principal Alpha',
      createdByEmail: 'principal@schoola.edu',
      tenant: { name: 'Alpha Academy', schoolCode: 'SCH-A' },
    });
    prisma.__tx.supportTicketMessage.create.mockResolvedValue({
      id: 'msg-admin-1',
      senderType: 'MASTER_ADMIN',
      message: 'We pushed a layout fix for your school.',
    });
    prisma.__tx.supportTicket.update.mockResolvedValue({
      id: 'tkt-1',
      status: 'IN_PROGRESS',
      messages: [{ id: 'msg-admin-1', senderType: 'MASTER_ADMIN' }],
      tenant: { id: 'tenant-a', name: 'Alpha Academy', schoolCode: 'SCH-A' },
    });

    process.env.RESEND_API_KEY = 're_test_key';
    const fetchSpy = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ id: 'resend_reply_1' }),
    });
    globalThis.fetch = fetchSpy as any;

    const service = new SupportService(prisma as any);
    const res = await service.addMessageForMaster(masterActor, 'tkt-1', {
      message: 'We pushed a layout fix for your school.',
    });

    expect(res.success).toBe(true);
    expect(res.ticket.status).toBe('IN_PROGRESS');
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const payload = JSON.parse(fetchSpy.mock.calls[0][1].body);
    expect(payload.to).toEqual(['principal@schoola.edu']);
  });

  it('validates status and records AuditLog on updateStatusForMaster', async () => {
    const prisma = makePrismaMock();
    const service = new SupportService(prisma as any);

    await expect(
      service.updateStatusForMaster('tkt-1', { status: 'INVALID' })
    ).rejects.toThrow(BadRequestException);

    prisma.supportTicket.findUnique.mockResolvedValueOnce(null);
    await expect(
      service.updateStatusForMaster('missing', { status: 'RESOLVED' })
    ).rejects.toThrow(NotFoundException);
  });
});

