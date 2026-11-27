import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import { IncomingMessage, ServerResponse } from 'node:http';
import { Socket } from 'node:net';
import jwt from 'jsonwebtoken';
import { SchoolsController } from '../schools/schools.controller.js';
import { SchoolsService } from '../schools/schools.service.js';
import { EnquiriesController } from '../admissions/enquiries.controller.js';
import { ApplicationsController } from '../admissions/applications.controller.js';
import { FollowUpsController } from '../admissions/follow-ups.controller.js';
import { PipelineController } from '../admissions/pipeline.controller.js';
import { EnquiriesService } from '../admissions/enquiries.service.js';
import { ApplicationsService } from '../admissions/applications.service.js';
import { FollowUpsService } from '../admissions/follow-ups.service.js';
import { SchoolUsersController } from '../school-users/school-users.controller.js';
import { SchoolUsersService } from '../school-users/school-users.service.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { signToken } from './jwt.util.js';

/**
 * Dispatch an HTTP request directly into NestJS's Express instance without binding a TCP port.
 */
async function dispatch(
  app: INestApplication,
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
  url: string,
  options: { headers?: Record<string, string>; body?: unknown } = {}
): Promise<{ status: number; body: any }> {
  const expressApp = app.getHttpAdapter().getInstance();

  return new Promise((resolve, reject) => {
    const socket = new Socket();
    const req = new IncomingMessage(socket);
    req.method = method;
    req.url = url;

    const headers: Record<string, string> = {};
    for (const [k, v] of Object.entries(options.headers || {})) {
      headers[k.toLowerCase()] = v;
    }

    let payloadBuf: Buffer | null = null;
    if (options.body !== undefined) {
      payloadBuf = Buffer.from(JSON.stringify(options.body));
      headers['content-type'] = 'application/json';
      headers['content-length'] = String(payloadBuf.length);
    }
    req.headers = headers;

    const res = new ServerResponse(req);
    const chunks: Buffer[] = [];
    const origWrite = res.write.bind(res);
    const origEnd = res.end.bind(res);

    res.write = ((chunk: any, ...args: any[]) => {
      if (chunk) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      }
      return origWrite(chunk, ...args);
    }) as any;

    res.end = ((chunk?: any, ...args: any[]) => {
      if (chunk && typeof chunk !== 'function') {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      }
      const raw = Buffer.concat(chunks).toString('utf8');
      let parsed: any = raw;
      try {
        parsed = raw ? JSON.parse(raw) : null;
      } catch {
        // leave as text
      }
      resolve({ status: res.statusCode, body: parsed });
      return origEnd(chunk, ...args);
    }) as any;

    res.on('error', reject);
    expressApp(req, res);

    if (payloadBuf) {
      req.push(payloadBuf);
    }
    req.push(null);
  });
}

describe('Security & Multi-Tenant Authorization Guards (Integration)', () => {
  let app: INestApplication;
  const originalSecret = process.env.JWT_SECRET;

  const schoolsServiceMock = {
    findAll: vi.fn().mockResolvedValue({ success: true, count: 0, tenants: [] }),
    create: vi.fn().mockResolvedValue({ success: true }),
  };

  const enquiriesServiceMock = {
    findAll: vi.fn().mockResolvedValue({ success: true, items: [] }),
    create: vi.fn().mockResolvedValue({ success: true }),
    getPipeline: vi.fn().mockResolvedValue({ success: true, board: {} }),
    updatePipelineStage: vi.fn().mockResolvedValue({ success: true }),
  };

  const applicationsServiceMock = {
    findAll: vi.fn().mockResolvedValue({ success: true, items: [] }),
    create: vi.fn().mockResolvedValue({ success: true }),
  };

  const followUpsServiceMock = {
    findAll: vi.fn().mockResolvedValue({ success: true, followUps: [] }),
  };

  const schoolUsersServiceMock = {
    listByTenant: vi.fn().mockResolvedValue({ success: true, count: 0, users: [] }),
    createForTenant: vi.fn().mockResolvedValue({ success: true }),
    updateMembership: vi.fn().mockResolvedValue({ success: true }),
  };

  const authServiceMock = {
    login: vi.fn(),
    getMe: vi.fn().mockResolvedValue({ success: true }),
    getTenantBranding: vi.fn().mockResolvedValue({ success: true }),
  };

  beforeAll(async () => {
    process.env.JWT_SECRET = 'integration_test_jwt_secret_2026';

    const moduleRef = await Test.createTestingModule({
      controllers: [
        AuthController,
        SchoolsController,
        EnquiriesController,
        ApplicationsController,
        FollowUpsController,
        PipelineController,
        SchoolUsersController,
      ],
      providers: [
        { provide: AuthService, useValue: authServiceMock },
        { provide: SchoolsService, useValue: schoolsServiceMock },
        { provide: EnquiriesService, useValue: enquiriesServiceMock },
        { provide: ApplicationsService, useValue: applicationsServiceMock },
        { provide: FollowUpsService, useValue: followUpsServiceMock },
        { provide: SchoolUsersService, useValue: schoolUsersServiceMock },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  afterAll(async () => {
    await app.close();
    if (originalSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalSecret;
    }
  });

  const makeSchoolToken = (role: string, tenantId = 'tenant-a', schoolCode = 'SCH-A') =>
    signToken({
      sub: `user-${role.toLowerCase()}`,
      email: `${role.toLowerCase()}@${schoolCode.toLowerCase()}.edu`,
      name: `Test ${role}`,
      userType: 'SCHOOL_USER',
      role,
      tenantId,
      schoolCode,
    });

  const makeMasterAdminToken = () =>
    signToken({
      sub: 'master-admin-01',
      email: 'admin@anvayrobo.com',
      name: 'Platform Super Admin',
      userType: 'MASTER_ADMIN',
      role: 'PLATFORM_SUPER_ADMIN',
      tenantId: null,
      schoolCode: null,
    });

  it('rejects unauthenticated requests with 401 across all protected endpoints', async () => {
    expect((await dispatch(app, 'GET', '/api/auth/me')).status).toBe(401);
    expect((await dispatch(app, 'GET', '/api/master/schools')).status).toBe(401);
    expect((await dispatch(app, 'GET', '/api/admissions/enquiries')).status).toBe(401);
    expect((await dispatch(app, 'GET', '/api/admissions/applications')).status).toBe(401);
    expect((await dispatch(app, 'GET', '/api/admissions/follow-ups')).status).toBe(401);
    expect((await dispatch(app, 'GET', '/api/admissions/pipeline')).status).toBe(401);
    expect((await dispatch(app, 'GET', '/api/school/users')).status).toBe(401);
  });

  it('rejects expired and tampered JWT tokens with 401', async () => {
    const expired = jwt.sign(
      {
        sub: 'u1',
        email: 'p@s.edu',
        name: 'P',
        userType: 'SCHOOL_USER',
        role: 'PRINCIPAL',
        tenantId: 'tenant-a',
      },
      process.env.JWT_SECRET!,
      { expiresIn: '-5s' }
    );
    const tampered = jwt.sign(
      {
        sub: 'u1',
        email: 'p@s.edu',
        name: 'P',
        userType: 'MASTER_ADMIN',
        role: 'PLATFORM_SUPER_ADMIN',
      },
      'wrong_signing_secret_12345'
    );

    expect(
      (
        await dispatch(app, 'GET', '/api/admissions/enquiries', {
          headers: { Authorization: `Bearer ${expired}` },
        })
      ).status
    ).toBe(401);

    expect(
      (
        await dispatch(app, 'GET', '/api/master/schools', {
          headers: { Authorization: `Bearer ${tampered}` },
        })
      ).status
    ).toBe(401);
  });

  it('enforces strict separation between Platform Super Admin and School Users', async () => {
    const principalToken = makeSchoolToken('PRINCIPAL');
    const masterToken = makeMasterAdminToken();

    // School Principal cannot access Master Admin endpoints
    expect(
      (
        await dispatch(app, 'GET', '/api/master/schools', {
          headers: { Authorization: `Bearer ${principalToken}` },
        })
      ).status
    ).toBe(403);

    expect(
      (
        await dispatch(app, 'POST', '/api/master/schools', {
          headers: { Authorization: `Bearer ${principalToken}` },
          body: { schoolCode: 'NEW', name: 'New School' },
        })
      ).status
    ).toBe(403);

    // Master Admin cannot invoke school-scoped CRM/staff routes directly
    expect(
      (
        await dispatch(app, 'GET', '/api/admissions/enquiries', {
          headers: { Authorization: `Bearer ${masterToken}` },
        })
      ).status
    ).toBe(403);

    expect(
      (
        await dispatch(app, 'GET', '/api/school/users', {
          headers: { Authorization: `Bearer ${masterToken}` },
        })
      ).status
    ).toBe(403);
  });

  it('blocks non-admissions roles (TEACHER, FEE_ACCOUNTANT, GATE_OPERATOR, STUDENT) from Admissions CRM and Staff Admin', async () => {
    for (const role of ['TEACHER', 'FEE_ACCOUNTANT', 'GATE_OPERATOR', 'STUDENT']) {
      const token = makeSchoolToken(role);
      expect(
        (
          await dispatch(app, 'GET', '/api/admissions/enquiries', {
            headers: { Authorization: `Bearer ${token}` },
          })
        ).status
      ).toBe(403);

      expect(
        (
          await dispatch(app, 'POST', '/api/admissions/applications', {
            headers: { Authorization: `Bearer ${token}` },
            body: {},
          })
        ).status
      ).toBe(403);

      expect(
        (
          await dispatch(app, 'GET', '/api/school/users', {
            headers: { Authorization: `Bearer ${token}` },
          })
        ).status
      ).toBe(403);
    }
  });

  it('blocks cross-tenant query/body tenantId tampering and resolves tenantId strictly from JWT', async () => {
    const principalAToken = makeSchoolToken('PRINCIPAL', 'tenant-a', 'SCH-A');

    expect(
      (
        await dispatch(app, 'GET', '/api/admissions/enquiries?tenantId=tenant-b', {
          headers: { Authorization: `Bearer ${principalAToken}` },
        })
      ).status
    ).toBe(403);

    expect(
      (
        await dispatch(app, 'POST', '/api/admissions/enquiries', {
          headers: { Authorization: `Bearer ${principalAToken}` },
          body: { tenantId: 'tenant-b', studentName: 'Aarav' },
        })
      ).status
    ).toBe(403);

    expect(
      (
        await dispatch(app, 'POST', '/api/school/users', {
          headers: { Authorization: `Bearer ${principalAToken}` },
          body: { tenantId: 'tenant-b', name: 'Evil', email: 'e@b.edu', role: 'TEACHER' },
        })
      ).status
    ).toBe(403);

    const okRes = await dispatch(app, 'GET', '/api/admissions/enquiries', {
      headers: { Authorization: `Bearer ${principalAToken}` },
    });
    expect(okRes.status).toBe(200);
    expect(enquiriesServiceMock.findAll).toHaveBeenCalledWith('tenant-a', expect.any(Object));
  });

  it('blocks forged school token claiming PLATFORM_SUPER_ADMIN role with SCHOOL_USER type', async () => {
    const forgedToken = signToken({
      sub: 'u-forged',
      email: 'hacker@school.edu',
      name: 'Hacker',
      userType: 'SCHOOL_USER',
      role: 'PLATFORM_SUPER_ADMIN',
      tenantId: 'tenant-a',
      schoolCode: 'SCH-A',
    });

    expect(
      (
        await dispatch(app, 'GET', '/api/master/schools', {
          headers: { Authorization: `Bearer ${forgedToken}` },
        })
      ).status
    ).toBe(403);
  });
});
