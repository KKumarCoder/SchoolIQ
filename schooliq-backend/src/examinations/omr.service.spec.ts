import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import QRCode from 'qrcode';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import type { JwtPayload } from '../auth/jwt.util.js';
import {
  A4_REGISTRATION_MARKERS,
  buildOmrLayoutSpec,
  computeDeterministicOmrCoordinates,
} from './omr-layout.util.js';
import {
  decryptOmrToken,
  extractRawOmrToken,
  formatOmrQrVerificationUrl,
  generateOpaqueOmrToken,
  hashOmrToken,
} from './omr-crypto.util.js';
import { renderOmrDocumentHtml } from './omr-html-pdf.util.js';
import { OmrService } from './omr.service.js';
import { ExaminationsController } from './examinations.controller.js';

describe('Phase 3 Personalized OMR Sheet Generator', () => {
  const principalActor: JwtPayload = {
    sub: 'user-p-1',
    email: 'principal@schoolA.edu',
    name: 'Principal A',
    userType: 'SCHOOL_USER',
    role: 'PRINCIPAL',
    tenantId: 'tenant-A',
    schoolCode: 'SCHA',
  };

  it('generates cryptographically unique, unpredictable QR tokens with zero PII or answer keys', () => {
    const t1 = generateOpaqueOmrToken();
    const t2 = generateOpaqueOmrToken();

    expect(t1.rawToken).not.toBe(t2.rawToken);
    expect(t1.tokenHash).not.toBe(t2.tokenHash);
    expect(t1.rawToken.startsWith('omr1.')).toBe(true);
    expect(hashOmrToken(t1.rawToken)).toBe(t1.tokenHash);
    expect(decryptOmrToken(t1.tokenEncrypted)).toBe(t1.rawToken);

    const url = formatOmrQrVerificationUrl(t1.rawToken);
    expect(extractRawOmrToken(url)).toBe(t1.rawToken);
    expect(url).not.toContain('tenant-A');
    expect(url).not.toContain('student');
    expect(url).not.toContain('isCorrect');
    expect(url).not.toContain('answer');
  });

  it('produces deterministic A4 layout geometry with safe margins, fiducials, 4/5 options, and multi-page pagination', () => {
    const spec4 = buildOmrLayoutSpec(4);
    const spec5 = buildOmrLayoutSpec(5);

    expect(spec4.pageWidthMm).toBe(210);
    expect(spec4.pageHeightMm).toBe(297);
    expect(spec4.optionsPerQuestion).toBe(4);
    expect(spec5.optionsPerQuestion).toBe(5);
    expect(A4_REGISTRATION_MARKERS).toHaveLength(4);

    // Every fiducial marker stays strictly inside [10mm..200mm] x [10mm..287mm]
    for (const marker of spec4.markers) {
      expect(marker.xMm).toBeGreaterThanOrEqual(spec4.safeMarginMm);
      expect(marker.yMm).toBeGreaterThanOrEqual(spec4.safeMarginMm);
      expect(marker.xMm + marker.sizeMm).toBeLessThanOrEqual(spec4.pageWidthMm - spec4.safeMarginMm);
      expect(marker.yMm + marker.sizeMm).toBeLessThanOrEqual(spec4.pageHeightMm - spec4.safeMarginMm);
    }

    // Multi-page layout check for 105 questions (90 on Page 1, 15 on Page 2)
    const examQuestions = Array.from({ length: 105 }, (_, i) => ({
      id: `eq-${i + 1}`,
      questionId: `q-${i + 1}`,
      questionNumber: i + 1,
      question: { questionType: 'MCQ' },
    }));

    const coords = computeDeterministicOmrCoordinates({
      spec: spec5,
      questionCount: 105,
      examQuestions,
    });

    expect(coords.pageCount).toBe(2);
    expect(coords.questions).toHaveLength(105);
    expect(coords.questions[0].page).toBe(1);
    expect(coords.questions[89].page).toBe(1);
    expect(coords.questions[90].page).toBe(2);
    expect(coords.questions[0].bubbles).toHaveLength(5);
    expect(coords.questions[0].bubbles.map((b) => b.label)).toEqual(['A', 'B', 'C', 'D', 'E']);

    // Re-running with exact same inputs gives byte-for-byte identical coordinates
    const coordsRepeat = computeDeterministicOmrCoordinates({
      spec: spec5,
      questionCount: 105,
      examQuestions,
    });
    expect(coordsRepeat).toEqual(coords);
  });

  it('maps PaperSet question ordering accurately so Set B differs from Set A', () => {
    const spec = buildOmrLayoutSpec(4);
    const examQuestions = [
      { id: 'eq-1', questionId: 'q-1', questionNumber: 1, question: { questionType: 'MCQ' } },
      { id: 'eq-2', questionId: 'q-2', questionNumber: 2, question: { questionType: 'MCQ' } },
      { id: 'eq-3', questionId: 'q-3', questionNumber: 3, question: { questionType: 'MCQ' } },
    ];

    const setBMapping = [
      { setQuestionNumber: 1, baseQuestionNumber: 3, examQuestionId: 'eq-3', questionId: 'q-3' },
      { setQuestionNumber: 2, baseQuestionNumber: 1, examQuestionId: 'eq-1', questionId: 'q-1' },
      { setQuestionNumber: 3, baseQuestionNumber: 2, examQuestionId: 'eq-2', questionId: 'q-2' },
    ];

    const layoutSetA = computeDeterministicOmrCoordinates({
      spec,
      questionCount: 3,
      examQuestions,
      paperSetMapping: null,
    });
    const layoutSetB = computeDeterministicOmrCoordinates({
      spec,
      questionCount: 3,
      examQuestions,
      paperSetMapping: setBMapping,
    });

    expect(layoutSetA.questions.map((q) => q.examQuestionId)).toEqual(['eq-1', 'eq-2', 'eq-3']);
    expect(layoutSetB.questions.map((q) => q.examQuestionId)).toEqual(['eq-3', 'eq-1', 'eq-2']);
    expect(layoutSetB.questions[0].printedQuestionNumber).toBe(1);
    expect(layoutSetB.questions[0].baseQuestionNumber).toBe(3);
  });

  it('renders readable SVG QR codes and A4 sheet HTML with zero answer-key leakage', async () => {
    const tokenInfo = generateOpaqueOmrToken();
    const verificationUrl = formatOmrQrVerificationUrl(tokenInfo.rawToken);
    const qrSvg = await QRCode.toString(verificationUrl, {
      type: 'svg',
      errorCorrectionLevel: 'M',
      margin: 1,
    });
    expect(qrSvg).toContain('<svg');
    expect(qrSvg).toContain('<path');

    const spec = buildOmrLayoutSpec(4);
    const layout = computeDeterministicOmrCoordinates({
      spec,
      questionCount: 105,
      examQuestions: Array.from({ length: 105 }, (_, i) => ({
        id: `eq-${i + 1}`,
        questionId: `q-${i + 1}`,
        questionNumber: i + 1,
        question: { questionType: 'MCQ' },
      })),
    });

    const html = renderOmrDocumentHtml([
      {
        school: { name: 'Model Public School', schoolCode: 'MPS-01', board: 'CBSE' },
        exam: {
          title: 'Mid Term Science',
          academicSessionName: '2026-2027',
          className: 'Class 10',
          subjectName: 'Physics',
        },
        student: {
          fullName: 'Aarav Sharma',
          rollNo: '101',
          admissionNo: 'ADM-101',
          sectionName: 'A',
          seatNumber: 'S-01',
        },
        sheet: {
          id: 'sheet-1',
          paperSetCode: 'B',
          templateCode: spec.templateCode,
          templateVersion: spec.templateVersion,
          generationNumber: 1,
          questionCount: 105,
          pageCount: layout.pageCount,
          optionsPerQuestion: 4,
          tokenHint: tokenInfo.tokenHint,
          spec,
          questions: layout.questions,
        },
        qrSvgMarkup: qrSvg,
      },
    ]);

    expect(html).toContain('width: 210mm');
    expect(html).toContain('height: 297mm');
    expect(html).toContain('data-marker="TL"');
    expect(html).toContain('data-marker="BR"');
    expect(html).toContain('data-page="2"');
    expect(html).toContain('AARAV SHARMA');
    expect(html).toContain('SET B');
    expect(html).not.toContain('isCorrect');
    expect(html).not.toContain('AnswerKey');
    expect(html).not.toContain(tokenInfo.rawToken); // SVG path encoded, never printed in plain text
  });

  it('rejects generation on unpublished exams and handles duplicates vs regeneration + revocation + cross-tenant checks', async () => {
    const storedSheets: any[] = [];
    const auditLogs: any[] = [];

    const mockPrisma: any = {
      tenantModule: { findFirst: vi.fn().mockResolvedValue({ isEnabled: true }) },
      exam: {
        findFirst: vi.fn().mockImplementation(async ({ where }) => {
          if (where.tenantId !== 'tenant-A') return null;
          if (where.id === 'exam-draft') {
            return {
              id: 'exam-draft',
              tenantId: 'tenant-A',
              title: 'Draft Exam',
              status: 'DRAFT',
              examQuestions: [{ id: 'eq-1', questionId: 'q-1', questionNumber: 1, question: { questionType: 'MCQ' } }],
              paperSets: [],
            };
          }
          return {
            id: 'exam-pub',
            tenantId: 'tenant-A',
            title: 'Published Exam',
            status: 'PUBLISHED',
            examQuestions: [
              { id: 'eq-1', questionId: 'q-1', questionNumber: 1, question: { questionType: 'MCQ' } },
              { id: 'eq-2', questionId: 'q-2', questionNumber: 2, question: { questionType: 'MCQ' } },
            ],
            paperSets: [
              {
                id: 'ps-A',
                setCode: 'A',
                title: 'Set A',
                questionMapping: [
                  { setQuestionNumber: 1, baseQuestionNumber: 1, examQuestionId: 'eq-1', questionId: 'q-1' },
                  { setQuestionNumber: 2, baseQuestionNumber: 2, examQuestionId: 'eq-2', questionId: 'q-2' },
                ],
              },
              {
                id: 'ps-B',
                setCode: 'B',
                title: 'Set B',
                questionMapping: [
                  { setQuestionNumber: 1, baseQuestionNumber: 2, examQuestionId: 'eq-2', questionId: 'q-2' },
                  { setQuestionNumber: 2, baseQuestionNumber: 1, examQuestionId: 'eq-1', questionId: 'q-1' },
                ],
              },
            ],
          };
        }),
      },
      studentExam: {
        count: vi.fn().mockResolvedValue(2),
        findMany: vi.fn().mockResolvedValue([
          { id: 'se-1', studentId: 'stu-1', paperSetId: 'ps-A' },
          { id: 'se-2', studentId: 'stu-2', paperSetId: 'ps-B' },
        ]),
      },
      omrGenerationJob: {
        create: vi.fn().mockImplementation(async ({ data }) => ({ id: 'job-1', ...data })),
        update: vi.fn().mockImplementation(async ({ data }) => ({ id: 'job-1', ...data })),
        findUnique: vi.fn().mockImplementation(async () => ({
          id: 'job-1',
          status: 'COMPLETED',
          totalRequested: 2,
          processedCount: 2,
          failedCount: 0,
        })),
        findFirst: vi.fn().mockImplementation(async ({ where }) =>
          where.tenantId === 'tenant-A' ? { id: where.id, tenantId: 'tenant-A', status: 'COMPLETED' } : null
        ),
      },
      omrSheet: {
        findFirst: vi.fn().mockImplementation(async ({ where }) => {
          if (where.qrTokenHash) {
            return (
              storedSheets.find(
                (s) => s.qrTokenHash === where.qrTokenHash && (!where.tenantId || s.tenantId === where.tenantId)
              ) || null
            );
          }
          if (where.id) {
            return (
              storedSheets.find(
                (s) => s.id === where.id && (!where.tenantId || s.tenantId === where.tenantId)
              ) || null
            );
          }
          if (where.studentExamId && where.status) {
            return (
              storedSheets.find(
                (s) => s.studentExamId === where.studentExamId && s.status === where.status
              ) || null
            );
          }
          return null;
        }),
        aggregate: vi.fn().mockImplementation(async ({ where }) => {
          const matching = storedSheets.filter((s) => s.studentExamId === where.studentExamId);
          const maxGen = matching.reduce((m, s) => Math.max(m, s.generationNumber), 0);
          return { _max: { generationNumber: maxGen } };
        }),
        create: vi.fn().mockImplementation(async ({ data }) => {
          const row = { id: `sheet-${storedSheets.length + 1}`, createdAt: new Date(), ...data };
          storedSheets.push(row);
          return row;
        }),
        update: vi.fn().mockImplementation(async ({ where, data }) => {
          const target = storedSheets.find((s) => s.id === where.id);
          if (target) Object.assign(target, data);
          return target;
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

    const omrService = new OmrService(mockPrisma);

    // 1. Draft exam rejection
    await expect(
      omrService.createBatchGenerationJob('tenant-A', principalActor, {
        examId: 'exam-draft',
        synchronous: true,
      })
    ).rejects.toThrow(ConflictException);

    // 2. Valid bulk generation on Published exam
    const genRes = await omrService.createBatchGenerationJob('tenant-A', principalActor, {
      examId: 'exam-pub',
      synchronous: true,
    });
    expect(genRes.success).toBe(true);
    expect(storedSheets).toHaveLength(2);
    expect(storedSheets[0].paperSetCode).toBe('A');
    expect(storedSheets[1].paperSetCode).toBe('B');
    expect(storedSheets[0].qrTokenHash).not.toBe(storedSheets[1].qrTokenHash);

    // 3. Duplicate generation without regenerateExisting preserves active sheets cleanly (still 2 total!)
    await omrService.createBatchGenerationJob('tenant-A', principalActor, {
      examId: 'exam-pub',
      regenerateExisting: false,
      synchronous: true,
    });
    expect(storedSheets.filter((s) => s.status === 'ACTIVE')).toHaveLength(2);

    // 4. Token verification & cross-tenant rejection
    const rawToken0 = decryptOmrToken(storedSheets[0].qrTokenEncrypted);
    const verifyOk = await omrService.verifyQrToken(
      'tenant-A',
      formatOmrQrVerificationUrl(rawToken0),
      principalActor
    );
    expect(verifyOk.valid).toBe(true);
    expect(verifyOk.sheet?.studentExamId).toBe('se-1');

    const verifyCrossTenant = await omrService.verifyQrToken(
      'tenant-B',
      rawToken0,
      principalActor
    );
    expect(verifyCrossTenant.valid).toBe(false);
    expect(verifyCrossTenant.reason).toBe('TOKEN_NOT_FOUND_OR_CROSS_TENANT');

    // 5. Revocation rejects token verification cleanly
    await omrService.revokeSheet('tenant-A', storedSheets[0].id, principalActor, 'Misprinted');
    const verifyAfterRevoke = await omrService.verifyQrToken(
      'tenant-A',
      rawToken0,
      principalActor
    );
    expect(verifyAfterRevoke.valid).toBe(false);
    expect(verifyAfterRevoke.reason).toBe('SHEET_REVOKED');

    // 6. Cross-tenant sheet lookup rejected with NotFoundException
    await expect(omrService.getSheetDetail('tenant-B', storedSheets[1].id)).rejects.toThrow(
      NotFoundException
    );

    // 7. Invalid question count rejected with BadRequestException
    await expect(
      omrService.createBatchGenerationJob('tenant-A', principalActor, {
        examId: 'exam-pub',
        questionCount: 999,
      })
    ).rejects.toThrow(BadRequestException);
  });

  it('blocks STUDENT and PARENT roles from accessing any OMR generator or sheet endpoints', () => {
    const guard = new RolesGuard(new Reflector());
    const endpoints: Array<keyof ExaminationsController> = [
      'listOmrTemplates',
      'getOmrConfig',
      'generateOmrBatch',
      'getOmrJobStatus',
      'listOmrSheets',
      'getOmrSheet',
      'getOmrRenderPayload',
      'downloadOmrSheetPdf',
      'regenerateOmrSheet',
      'revokeOmrSheet',
      'verifyOmrToken',
    ];

    for (const role of ['STUDENT', 'PARENT']) {
      for (const methodName of endpoints) {
        const ctx: any = {
          getHandler: () => ExaminationsController.prototype[methodName],
          getClass: () => ExaminationsController,
          switchToHttp: () => ({
            getRequest: () => ({ user: { role, userType: 'SCHOOL_USER', tenantId: 'tenant-A' } }),
          }),
        };
        expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
      }
    }
  });
});

