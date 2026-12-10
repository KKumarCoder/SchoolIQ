import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { createHmac } from 'node:crypto';
import fs from 'node:fs';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import type { JwtPayload } from '../auth/jwt.util.js';
import {
  formatOmrQrVerificationUrl,
  generateOpaqueOmrToken,
} from './omr-crypto.util.js';
import { OmrScannerService } from './omr-scanner.service.js';
import { ExaminationsController } from './examinations.controller.js';

describe('Phase 4 OMR Scanner Backend Integration & Security', () => {
  const staffActor: JwtPayload = {
    sub: 'user-staff-1',
    email: 'teacher@schoolA.edu',
    name: 'Asha Teacher',
    userType: 'SCHOOL_USER',
    role: 'TEACHER',
    tenantId: 'tenant-A',
    schoolCode: 'SCHA',
  };

  it('rejects duplicate uploads, invalid files, tampered worker signatures, cross-tenant lookups, and preserves machine immutability on manual correction', async () => {
    const scanJobs: any[] = [];
    const responses: any[] = [
      {
        id: 'resp-1',
        tenantId: 'tenant-A',
        scanJobId: 'scan-1',
        scanPageId: 'pg-1',
        examId: 'exam-1',
        printedQuestionNumber: 1,
        detectedOption: 'A,B',
        detectionStatus: 'MULTIPLE_MARKS',
        confidenceScore: 0.35,
        fillRatios: { A: 0.78, B: 0.65, C: 0.04, D: 0.02 },
        needsReview: true,
        finalOption: 'A,B',
        isManuallyCorrected: false,
      },
    ];
    const corrections: any[] = [];
    const auditLogs: any[] = [];

    const tokenData = generateOpaqueOmrToken();
    const omrSheets = [
      {
        id: 'sheet-active',
        tenantId: 'tenant-A',
        examId: 'exam-1',
        studentExamId: 'se-1',
        studentId: 'stu-1',
        paperSetCode: 'B',
        status: 'ACTIVE',
        isRevoked: false,
        qrTokenHash: tokenData.tokenHash,
        layoutSnapshot: { pageCount: 1, questions: [] },
      },
      {
        id: 'sheet-other-tenant',
        tenantId: 'tenant-B',
        examId: 'exam-B',
        studentExamId: 'se-B',
        studentId: 'stu-B',
        paperSetCode: 'A',
        status: 'ACTIVE',
        isRevoked: false,
        qrTokenHash: generateOpaqueOmrToken().tokenHash,
        layoutSnapshot: { pageCount: 1, questions: [] },
      },
    ];

    const mockPrisma: any = {
      tenantModule: { findFirst: vi.fn().mockResolvedValue({ isEnabled: true }) },
      exam: {
        findFirst: vi.fn().mockImplementation(async ({ where }) =>
          where.tenantId === 'tenant-A' && where.id === 'exam-1'
            ? { id: 'exam-1', title: 'Term 1 Physics', status: 'PUBLISHED' }
            : null
        ),
      },
      omrScanJob: {
        findFirst: vi.fn().mockImplementation(async ({ where }) => {
          return (
            scanJobs.find(
              (j) =>
                (!where.tenantId || j.tenantId === where.tenantId) &&
                (!where.examId || j.examId === where.examId) &&
                (!where.id || j.id === where.id) &&
                (!where.fileSha256 || j.fileSha256 === where.fileSha256)
            ) || null
          );
        }),
        create: vi.fn().mockImplementation(async ({ data }) => {
          const row = { id: `scan-${scanJobs.length + 1}`, ...data };
          scanJobs.push(row);
          return row;
        }),
        update: vi.fn().mockImplementation(async ({ where, data }) => {
          const j = scanJobs.find((x) => x.id === where.id);
          if (j) Object.assign(j, data);
          return j;
        }),
        findUnique: vi.fn().mockImplementation(async ({ where }) =>
          scanJobs.find((x) => x.id === where.id) || null
        ),
      },
      omrSheet: {
        findFirst: vi.fn().mockImplementation(async ({ where }) =>
          omrSheets.find(
            (s) => s.qrTokenHash === where.qrTokenHash && s.tenantId === where.tenantId
          ) || null
        ),
      },
      omrScanResponse: {
        findFirst: vi.fn().mockImplementation(async ({ where }) =>
          responses.find(
            (r) =>
              r.id === where.id &&
              r.scanJobId === where.scanJobId &&
              r.tenantId === where.tenantId
          ) || null
        ),
        update: vi.fn().mockImplementation(async ({ where, data }) => {
          const r = responses.find((x) => x.id === where.id);
          if (r) Object.assign(r, data);
          return r;
        }),
        count: vi.fn().mockImplementation(async ({ where }) =>
          responses.filter(
            (r) =>
              r.scanJobId === where.scanJobId &&
              r.tenantId === where.tenantId &&
              r.needsReview === where.needsReview
          ).length
        ),
      },
      omrScanPage: {
        count: vi.fn().mockResolvedValue(0),
      },
      omrScanCorrection: {
        create: vi.fn().mockImplementation(async ({ data }) => {
          const row = { id: `corr-${corrections.length + 1}`, ...data };
          corrections.push(row);
          return row;
        }),
      },
      auditLog: {
        create: vi.fn().mockImplementation(async ({ data }) => {
          auditLogs.push(data);
          return data;
        }),
      },
      $transaction: async (cb: any) => cb(mockPrisma),
    };

    const service = new OmrScannerService(mockPrisma);

    // 1. Invalid file header rejected
    await expect(
      service.ingestScanUpload(
        'tenant-A',
        staffActor,
        {
          originalname: 'bad.txt',
          mimetype: 'text/plain',
          size: 12,
          buffer: Buffer.from('not a pdf'),
        },
        { examId: 'exam-1' }
      )
    ).rejects.toThrow(BadRequestException);

    // 2. Valid PDF accepted & stored cleanly
    vi.spyOn(service, 'executeWorkerForScanJob').mockResolvedValue(undefined);
    const validPdfBytes = Buffer.from('%PDF-1.4\n%fake test pdf\n%%EOF');
    const uploadRes = await service.ingestScanUpload(
      'tenant-A',
      staffActor,
      {
        originalname: 'batch1.pdf',
        mimetype: 'application/pdf',
        size: validPdfBytes.length,
        buffer: validPdfBytes,
      },
      { examId: 'exam-1', synchronous: true }
    );
    expect(uploadRes.success).toBe(true);
    expect(scanJobs).toHaveLength(1);
    const jobId = scanJobs[0].id;
    expect(fs.existsSync(scanJobs[0].originalStoragePath)).toBe(true);

    // 3. Duplicate upload rejected with ConflictException
    await expect(
      service.ingestScanUpload(
        'tenant-A',
        staffActor,
        {
          originalname: 'batch1_copy.pdf',
          mimetype: 'application/pdf',
          size: validPdfBytes.length,
          buffer: validPdfBytes,
        },
        { examId: 'exam-1' }
      )
    ).rejects.toThrow(ConflictException);

    // Clean temp uploaded folder
    fs.rmSync(
      scanJobs[0].originalStoragePath.replace(/[/\\][^/\\]+$/, ''),
      { recursive: true, force: true }
    );

    // 4. Worker HMAC signature check
    const qrPayload = formatOmrQrVerificationUrl(tokenData.rawToken);
    const workerSecret =
      process.env.OMR_WORKER_SECRET ||
      process.env.JWT_SECRET ||
      'schooliq-omr-worker-dev-secret-change-in-prod';
    const validSig = createHmac('sha256', workerSecret)
      .update(`${jobId}:tenant-A:exam-1:${qrPayload}`, 'utf8')
      .digest('hex');

    await expect(
      service.resolveQrForWorker('0'.repeat(64), {
        jobId,
        tenantId: 'tenant-A',
        examId: 'exam-1',
        qrPayload,
      })
    ).rejects.toThrow(UnauthorizedException);

    const qrValid = await service.resolveQrForWorker(validSig, {
      jobId,
      tenantId: 'tenant-A',
      examId: 'exam-1',
      qrPayload,
    });
    expect(qrValid.valid).toBe(true);
    expect(qrValid.omrSheetId).toBe('sheet-active');

    // Cross-tenant QR check blocked cleanly
    const crossTenantSig = createHmac('sha256', workerSecret)
      .update(`${jobId}:tenant-B:exam-1:${qrPayload}`, 'utf8')
      .digest('hex');
    const qrCross = await service.resolveQrForWorker(crossTenantSig, {
      jobId,
      tenantId: 'tenant-B',
      examId: 'exam-1',
      qrPayload,
    });
    expect(qrCross.valid).toBe(false);

    // 5. Manual correction keeps detectedOption immutable & logs OmrScanCorrection
    const reviewRes = await service.submitManualReview('tenant-A', 'scan-1', staffActor, {
      corrections: [
        {
          responseId: 'resp-1',
          correctedOption: 'B',
          reason: 'A was clearly erased by candidate',
        },
      ],
    });
    expect(reviewRes.success).toBe(true);
    expect(reviewRes.remainingNeedsReview).toBe(0);
    expect(responses[0].detectedOption).toBe('A,B'); // Immutable machine detection preserved!
    expect(responses[0].finalOption).toBe('B');
    expect(responses[0].isManuallyCorrected).toBe(true);
    expect(corrections).toHaveLength(1);
    expect(corrections[0].previousOption).toBe('A,B');
    expect(corrections[0].correctedOption).toBe('B');

    // Cross-tenant detail access rejected
    await expect(service.getScanDetail('tenant-B', jobId)).rejects.toThrow(
      NotFoundException
    );
  });

  it('forbids STUDENT and PARENT roles from accessing any Phase 4 OMR scanner endpoints', () => {
    const guard = new RolesGuard(new Reflector());
    const endpoints: Array<keyof ExaminationsController> = [
      'uploadOmrScan',
      'listOmrScans',
      'getOmrScanDetail',
      'getOmrScanPages',
      'getOmrScanPageImage',
      'getOmrScanResponses',
      'reprocessOmrScan',
      'manualReviewOmrScan',
    ];

    for (const role of ['STUDENT', 'PARENT']) {
      for (const methodName of endpoints) {
        const ctx: any = {
          getHandler: () => ExaminationsController.prototype[methodName],
          getClass: () => ExaminationsController,
          switchToHttp: () => ({
            getRequest: () => ({
              user: { role, userType: 'SCHOOL_USER', tenantId: 'tenant-A' },
            }),
          }),
        };
        expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
      }
    }
  });
});
