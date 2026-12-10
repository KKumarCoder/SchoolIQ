import { IncomingMessage, ServerResponse } from 'node:http';
import { Socket } from 'node:net';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { signToken } from '../auth/jwt.util.js';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  ExaminationsController,
  OmrWorkerInternalController,
} from './examinations.controller.js';
import { EvaluationService } from './evaluation.service.js';
import { ExamsService } from './exams.service.js';
import { OmrScannerService } from './omr-scanner.service.js';
import { OmrService } from './omr.service.js';
import { QuestionsService } from './questions.service.js';
import { SubjectsService } from './subjects.service.js';

async function dispatch(
  app: INestApplication,
  method: 'GET' | 'POST',
  url: string,
  options: { headers?: Record<string, string>; jsonBody?: unknown } = {}
): Promise<{ status: number; headers: Record<string, any>; body: any; rawBytes: Buffer }> {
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
    let bodyBuf = Buffer.alloc(0);
    if (options.jsonBody !== undefined) {
      bodyBuf = Buffer.from(JSON.stringify(options.jsonBody), 'utf8');
      headers['content-type'] = 'application/json';
      headers['content-length'] = String(bodyBuf.length);
    }
    req.headers = headers;

    const res = new ServerResponse(req);
    const chunks: Buffer[] = [];
    const origWrite = res.write.bind(res);
    const origEnd = res.end.bind(res);
    res.write = ((c: any, ...rest: any[]) => {
      if (c) chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c));
      return (origWrite as any)(c, ...rest);
    }) as any;
    res.end = ((c: any, ...rest: any[]) => {
      if (c) chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c));
      const full = Buffer.concat(chunks);
      let parsed: any = full.toString('utf8');
      try {
        parsed = JSON.parse(parsed);
      } catch {
        // binary payload
      }
      resolve({ status: res.statusCode, headers: res.getHeaders(), body: parsed, rawBytes: full });
      return (origEnd as any)(c, ...rest);
    }) as any;

    expressApp(req, res, (err: unknown) => {
      if (err) reject(err);
    });
    process.nextTick(() => {
      if (bodyBuf.length > 0) req.push(bodyBuf);
      req.complete = true;
      req.push(null);
    });
  });
}

function createPhase5MockPrisma() {
  const tenantA = 'tenant-eval-A';
  const tenantB = 'tenant-eval-B';
  const examId = 'exam-eval-1';
  const studentA1 = 'stu-1';
  const studentA2 = 'stu-2';

  const students: any[] = [
    {
      id: studentA1,
      tenantId: tenantA,
      userId: 'user-stu-1',
      firstName: 'Aarav',
      lastName: 'Verma',
      admissionNo: 'ADM-501',
      rollNo: '101',
      section: { id: 'sec-cls-1', name: 'A' },
      guardians: [{ email: 'parent.aarav@example.com' }],
      extendedProfile: {},
    },
    {
      id: studentA2,
      tenantId: tenantA,
      userId: 'user-stu-2',
      firstName: 'Diya',
      lastName: 'Nair',
      admissionNo: 'ADM-502',
      rollNo: '102',
      section: { id: 'sec-cls-1', name: 'A' },
      guardians: [],
      extendedProfile: {},
    },
  ];

  const exam: any = {
    id: examId,
    tenantId: tenantA,
    classId: 'cls-10',
    sectionId: 'sec-cls-1',
    subjectId: 'sub-phy',
    academicSessionId: 'sess-2026',
    title: 'Class 10 Physics Term Test',
    paperCode: 'PHY-10',
    examType: 'MID_TERM',
    examDate: new Date('2026-12-01'),
    maxMarks: 13,
    passingMarks: 6,
    negativeMarkingEnabled: true,
    defaultNegativeMarks: 1,
    status: 'PUBLISHED',
    isAnswerKeyFrozen: false,
    gradeScale: [
      { minPercent: 80, grade: 'A1' },
      { minPercent: 60, grade: 'B1' },
      { minPercent: 0, grade: 'C' },
    ],
    evaluationConfig: { multiSelectPolicy: 'PARTIAL_CREDIT' },
    tenant: { name: 'Shree Ram Public School' },
    subject: { id: 'sub-phy', name: 'Physics', code: 'PHY-10' },
    class: { id: 'cls-10', name: 'Class 10' },
    section: { id: 'sec-cls-1', name: 'A' },
    academicSession: { id: 'sess-2026', name: '2026-2027' },
    sections: [
      { id: 'esec-a', code: 'A', title: 'Objective', orderIndex: 1, requiredQuestionCount: null },
      { id: 'esec-b', code: 'B', title: 'Subjective', orderIndex: 2, requiredQuestionCount: null },
    ],
    examQuestions: [
      {
        id: 'eq-1',
        sectionId: 'esec-a',
        questionId: 'q-1',
        questionNumber: 1,
        marks: 4,
        negativeMarks: 1,
        isOptional: false,
        snapshotPrompt: 'SI unit of force?',
        markingRubric: null,
        question: { id: 'q-1', questionType: 'MCQ', prompt: 'SI unit of force?', numericTolerance: null, acceptedTextAnswers: [], markingRubric: null },
      },
      {
        id: 'eq-2',
        sectionId: 'esec-a',
        questionId: 'q-2',
        questionNumber: 2,
        marks: 4,
        negativeMarks: 1,
        isOptional: false,
        snapshotPrompt: 'Acceleration due to gravity (m/s2)?',
        markingRubric: null,
        question: { id: 'q-2', questionType: 'NUMERICAL', prompt: 'g value?', numericTolerance: 0.1, acceptedTextAnswers: [], markingRubric: null },
      },
      {
        id: 'eq-3',
        sectionId: 'esec-b',
        questionId: 'q-3',
        questionNumber: 3,
        marks: 5,
        negativeMarks: 0,
        isOptional: false,
        snapshotPrompt: 'State Newton second law.',
        markingRubric: '2 marks statement + 3 marks derivation',
        question: { id: 'q-3', questionType: 'LONG_ANSWER', prompt: 'State Newton second law.', numericTolerance: null, acceptedTextAnswers: [], markingRubric: '2 marks statement + 3 marks derivation' },
      },
    ],
  };

  // Set A keeps Q1=1 (A->A), Q2=2; Set B rotates questions [Q2, Q1, Q3] & rotates Q1 options A->B
  const paperSetB = {
    id: 'ps-B',
    examId,
    setCode: 'B',
    title: 'Set B',
    questionMapping: [
      { setQuestionNumber: 1, baseQuestionNumber: 2, examQuestionId: 'eq-2', questionId: 'q-2', optionPermutation: { A: 'B', B: 'C', C: 'D', D: 'A' } },
      { setQuestionNumber: 2, baseQuestionNumber: 1, examQuestionId: 'eq-1', questionId: 'q-1', optionPermutation: { A: 'B', B: 'C', C: 'D', D: 'A' } },
      { setQuestionNumber: 3, baseQuestionNumber: 3, examQuestionId: 'eq-3', questionId: 'q-3' },
    ],
  };

  const answerKey: any = {
    id: 'ak-v1',
    tenantId: tenantA,
    examId,
    paperSetId: null,
    version: 1,
    isActive: true,
    isFrozen: false, // Initially unfrozen to assert rejection!
    frozenAt: null,
    paperSet: null,
    entries: [
      { id: 'ake-1', examQuestionId: 'eq-1', questionNumber: 1, correctOptionLabels: ['A'], correctTextAnswer: null, acceptedTextAnswers: [], numericAnswer: null, numericTolerance: null, multiSelectPolicy: null, correctMarks: 4, negativeMarks: 1, isBonus: false, markingRubric: null },
      { id: 'ake-2', examQuestionId: 'eq-2', questionNumber: 2, correctOptionLabels: [], correctTextAnswer: null, acceptedTextAnswers: [], numericAnswer: 9.8, numericTolerance: 0.1, multiSelectPolicy: null, correctMarks: 4, negativeMarks: 1, isBonus: false, markingRubric: null },
      { id: 'ake-3', examQuestionId: 'eq-3', questionNumber: 3, correctOptionLabels: [], correctTextAnswer: null, acceptedTextAnswers: [], numericAnswer: null, numericTolerance: null, multiSelectPolicy: null, correctMarks: 5, negativeMarks: 0, isBonus: false, markingRubric: '2 marks statement + 3 marks derivation' },
    ],
  };

  const studentExams: any[] = [
    { id: 'se-1', tenantId: tenantA, examId, studentId: studentA1, paperSetId: 'ps-B', paperSet: paperSetB, student: students[0], status: 'APPEARED', assignedAt: new Date() },
    { id: 'se-2', tenantId: tenantA, examId, studentId: studentA2, paperSetId: 'ps-B', paperSet: paperSetB, student: students[1], status: 'APPEARED', assignedAt: new Date() },
  ];

  // Scan pages & OMR responses: se-1 has ambiguous response (needsReview: true) initially!
  const scanPages: any[] = [
    {
      id: 'sp-1',
      tenantId: tenantA,
      examId,
      scanJobId: 'job-1',
      studentExamId: 'se-1',
      paperSetCode: 'B',
      status: 'PROCESSED',
      pageIndex: 1,
      createdAt: new Date(),
      responses: [
        // On Set B, printed Q2 = eq-1! Base 'A' is printed as 'B'. Mark initially AMBIGUOUS + needsReview=true
        { id: 'sr-1', examQuestionId: 'eq-1', printedQuestionNumber: 2, detectedOption: 'B', finalOption: 'B', detectionStatus: 'AMBIGUOUS', needsReview: true },
      ],
    },
    {
      id: 'sp-2',
      tenantId: tenantA,
      examId,
      scanJobId: 'job-1',
      studentExamId: 'se-2',
      paperSetCode: 'B',
      status: 'PROCESSED',
      pageIndex: 2,
      createdAt: new Date(),
      responses: [
        // Wrong answer 'C' (canonical B) on eq-1 -> should get -1 negative mark!
        { id: 'sr-2', examQuestionId: 'eq-1', printedQuestionNumber: 2, detectedOption: 'C', finalOption: 'C', detectionStatus: 'DETECTED', needsReview: false },
      ],
    },
  ];

  const memberships: any[] = [
    { userId: 'teacher-assigned', tenantId: tenantA, role: 'TEACHER', isActive: true, assignedScope: { classIds: ['cls-10'], subjectIds: ['sub-phy'] } },
    { userId: 'teacher-other-sub', tenantId: tenantA, role: 'TEACHER', isActive: true, assignedScope: { classIds: ['cls-10'], subjectIds: ['sub-math'] } },
  ];

  const evaluations: any[] = [];
  const studentResults: any[] = [];
  const questionEvaluations: any[] = [];
  const publications: any[] = [];
  const revisions: any[] = [];
  const auditLogs: any[] = [];
  let seq = 1;
  const uid = (prefix: string) => `${prefix}-${seq++}`;

  const hydrateResult = (r: any) => ({
    ...r,
    tenant: exam.tenant,
    exam,
    student: students.find((s) => s.id === r.studentId),
    paperSet: paperSetB,
    questionEvaluations: questionEvaluations
      .filter((q) => q.studentExamResultId === r.id)
      .map((q) => ({
        ...q,
        examQuestion: exam.examQuestions.find((eq: any) => eq.id === q.examQuestionId),
      })),
  });

  const prisma: any = {
    __store: { evaluations, studentResults, questionEvaluations, publications, revisions, auditLogs, answerKey, scanPages },
    tenantModule: { findFirst: async () => null },
    tenantMembership: {
      findFirst: async ({ where }: any) =>
        memberships.find(
          (m) => m.userId === where.userId && m.tenantId === where.tenantId && m.role === where.role && m.isActive
        ) || null,
    },
    student: {
      findMany: async ({ where }: any) =>
        students.filter((s) => {
          if (where.tenantId && s.tenantId !== where.tenantId) return false;
          if (where.OR) {
            return where.OR.some((cond: any) => {
              if (cond.userId && s.userId === cond.userId) return true;
              if (cond.guardians?.some?.email) {
                return s.guardians.some((g: any) => g.email === cond.guardians.some.email);
              }
              return false;
            });
          }
          return true;
        }),
    },
    exam: {
      findFirst: async ({ where }: any) => {
        if (where.id !== exam.id || where.tenantId !== exam.tenantId) return null;
        return {
          ...exam,
          paperSets: [paperSetB],
          answerKeys: answerKey.isFrozen ? [answerKey] : [],
          studentExams,
        };
      },
      update: async ({ where, data }: any) => {
        if (where.id === exam.id) Object.assign(exam, data);
        return exam;
      },
    },
    studentExam: {
      update: async ({ where, data }: any) => {
        const row = studentExams.find((s) => s.id === where.id);
        if (row) Object.assign(row, data);
        return row;
      },
      updateMany: async ({ where, data }: any) => {
        for (const s of studentExams) {
          if (where.id?.in?.includes(s.id)) Object.assign(s, data);
        }
        return { count: 1 };
      },
    },
    omrScanJob: { findMany: async () => [{ id: 'job-1', examId, tenantId: tenantA }] },
    omrScanPage: {
      findMany: async ({ where }: any) =>
        scanPages.filter(
          (p) =>
            p.tenantId === where.tenantId &&
            p.examId === where.examId &&
            (!where.status?.in || where.status.in.includes(p.status))
        ),
    },
    examEvaluation: {
      findFirst: async ({ where }: any) => {
        const list = evaluations
          .filter((e) => {
            if (where.id && e.id !== where.id) return false;
            if (where.tenantId && e.tenantId !== where.tenantId) return false;
            if (where.examId && e.examId !== where.examId) return false;
            if (where.status && typeof where.status === 'string' && e.status !== where.status) return false;
            if (where.status?.in && !where.status.in.includes(e.status)) return false;
            if (where.answerKeyVersion !== undefined && e.answerKeyVersion !== where.answerKeyVersion) return false;
            if (where.OR) {
              return where.OR.some(
                (o: any) =>
                  (o.status && e.status === o.status) ||
                  (o.isLockedForProcessing !== undefined && e.isLockedForProcessing === o.isLockedForProcessing)
              );
            }
            return true;
          })
          .sort((a, b) => b.version - a.version);
        const found = list[0] || null;
        if (!found) return null;
        return {
          ...found,
          exam,
          studentResults: studentResults.filter((r) => r.examEvaluationId === found.id).map(hydrateResult),
        };
      },
      findMany: async ({ where }: any) =>
        evaluations
          .filter((e) => e.tenantId === where.tenantId && e.examId === where.examId)
          .sort((a, b) => b.version - a.version)
          .map((e) => ({
            ...e,
            exam,
            studentResults: studentResults.filter((r) => r.examEvaluationId === e.id).map(hydrateResult),
          })),
      aggregate: async ({ where }: any) => {
        const versions = evaluations.filter((e) => e.examId === where.examId).map((e) => e.version);
        return { _max: { version: versions.length ? Math.max(...versions) : null } };
      },
      create: async ({ data }: any) => {
        const created = { id: uid('eval'), createdAt: new Date(), updatedAt: new Date(), ...data };
        evaluations.push(created);
        return created;
      },
      update: async ({ where, data }: any) => {
        const row = evaluations.find((e) => e.id === where.id);
        if (row) Object.assign(row, data);
        return {
          ...row,
          studentResults: studentResults.filter((r) => r.examEvaluationId === row.id).map(hydrateResult),
        };
      },
    },
    studentExamResult: {
      count: async ({ where }: any) =>
        studentResults.filter(
          (r) =>
            r.tenantId === where.tenantId &&
            (!where.studentId?.in || where.studentId.in.includes(r.studentId)) &&
            (where.isPublished === undefined || r.isPublished === where.isPublished) &&
            (where.isLatestPublished === undefined || r.isLatestPublished === where.isLatestPublished)
        ).length,
      findMany: async ({ where }: any) =>
        studentResults
          .filter((r) => {
            if (where.examEvaluationId && r.examEvaluationId !== where.examEvaluationId) return false;
            if (where.tenantId && r.tenantId !== where.tenantId) return false;
            if (where.studentId?.in && !where.studentId.in.includes(r.studentId)) return false;
            if (where.isPublished !== undefined && r.isPublished !== where.isPublished) return false;
            if (where.isLatestPublished !== undefined && r.isLatestPublished !== where.isLatestPublished) return false;
            return true;
          })
          .map(hydrateResult),
      findFirst: async ({ where }: any) => {
        const row = studentResults.find((r) => {
          if (where.id && r.id !== where.id) return false;
          if (where.tenantId && r.tenantId !== where.tenantId) return false;
          if (where.studentId?.in && !where.studentId.in.includes(r.studentId)) return false;
          if (where.isPublished !== undefined && r.isPublished !== where.isPublished) return false;
          if (where.isLatestPublished !== undefined && r.isLatestPublished !== where.isLatestPublished) return false;
          return true;
        });
        return row ? hydrateResult(row) : null;
      },
      create: async ({ data }: any) => {
        const row = { id: uid('ser'), createdAt: new Date(), updatedAt: new Date(), ...data };
        studentResults.push(row);
        return row;
      },
      update: async ({ where, data }: any) => {
        const row = studentResults.find((r) => r.id === where.id);
        if (row) Object.assign(row, data);
        return row;
      },
      updateMany: async ({ where, data }: any) => {
        for (const r of studentResults) {
          if (where.examEvaluationId && r.examEvaluationId !== where.examEvaluationId) continue;
          if (where.tenantId && r.tenantId !== where.tenantId) continue;
          if (where.examId && r.examId !== where.examId) continue;
          if (where.isLatestPublished !== undefined && r.isLatestPublished !== where.isLatestPublished) continue;
          Object.assign(r, data);
        }
        return { count: 1 };
      },
    },
    questionEvaluation: {
      findMany: async ({ where }: any) =>
        questionEvaluations
          .filter((q) => {
            if (where.id?.in && !where.id.in.includes(q.id)) return false;
            if (where.tenantId && q.tenantId !== where.tenantId) return false;
            if (where.examEvaluationId && q.examEvaluationId !== where.examEvaluationId) return false;
            if (where.studentExamResultId && q.studentExamResultId !== where.studentExamResultId) return false;
            if (where.needsManualGrading !== undefined && q.needsManualGrading !== where.needsManualGrading) return false;
            return true;
          })
          .map((q) => ({
            ...q,
            examQuestion: exam.examQuestions.find((eq: any) => eq.id === q.examQuestionId),
            studentExamResult: hydrateResult(
              studentResults.find((r) => r.id === q.studentExamResultId)
            ),
          })),
      createMany: async ({ data }: any) => {
        for (const item of data) {
          questionEvaluations.push({ id: uid('qe'), ...item });
        }
        return { count: data.length };
      },
      update: async ({ where, data }: any) => {
        const row = questionEvaluations.find((q) => q.id === where.id);
        if (row) Object.assign(row, data);
        return row;
      },
    },
    resultPublication: {
      findFirst: async ({ where }: any) =>
        publications
          .filter(
            (p) =>
              p.tenantId === where.tenantId &&
              p.examId === where.examId &&
              (where.isActive === undefined || p.isActive === where.isActive)
          )
          .sort((a, b) => b.version - a.version)[0] || null,
      findMany: async ({ where }: any) =>
        publications.filter((p) => p.tenantId === where.tenantId && p.examId === where.examId),
      aggregate: async ({ where }: any) => {
        const vs = publications.filter((p) => p.examId === where.examId).map((p) => p.version);
        return { _max: { version: vs.length ? Math.max(...vs) : null } };
      },
      create: async ({ data }: any) => {
        const row = { id: uid('pub'), createdAt: new Date(), ...data };
        publications.push(row);
        return row;
      },
      updateMany: async ({ where, data }: any) => {
        for (const p of publications) {
          if (p.tenantId === where.tenantId && p.examId === where.examId && p.isActive === where.isActive) {
            Object.assign(p, data);
          }
        }
        return { count: 1 };
      },
    },
    resultRevision: {
      findMany: async ({ where }: any) =>
        revisions.filter((r) => r.tenantId === where.tenantId && r.examId === where.examId),
      create: async ({ data }: any) => {
        const row = { id: uid('rev'), createdAt: new Date(), ...data };
        revisions.push(row);
        return row;
      },
    },
    auditLog: {
      create: async ({ data }: any) => {
        auditLogs.push(data);
        return data;
      },
    },
    $transaction: async (cb: any) => cb(prisma),
  };

  return { prisma, tenantA, tenantB, examId };
}

describe('Phase 5 Evaluation, Subjective Grading, Publication, Revision & Privacy E2E', () => {
  it('enforces frozen keys, unreviewed OMR blocking, PaperSet B mapping, teacher grading, RBAC approval/publish, student privacy, revisions & PDFs', async () => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'phase5-test-secret-key-minimum-32chars';
    const { prisma, tenantA, tenantB, examId } = createPhase5MockPrisma();

    const moduleRef = await Test.createTestingModule({
      controllers: [ExaminationsController, OmrWorkerInternalController],
      providers: [
        EvaluationService,
        { provide: SubjectsService, useValue: {} },
        { provide: QuestionsService, useValue: {} },
        { provide: ExamsService, useValue: {} },
        { provide: OmrService, useValue: {} },
        { provide: OmrScannerService, useValue: {} },
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    const app = moduleRef.createNestApplication();
    await app.init();

    const principalA = signToken({ sub: 'prin-a', email: 'prin@a.com', name: 'Principal A', userType: 'SCHOOL_USER', role: 'PRINCIPAL', tenantId: tenantA, schoolCode: 'SCHA' });
    const teacherAssigned = signToken({ sub: 'teacher-assigned', email: 't1@a.com', name: 'Physics Teacher', userType: 'SCHOOL_USER', role: 'TEACHER', tenantId: tenantA, schoolCode: 'SCHA' });
    const teacherWrongSub = signToken({ sub: 'teacher-other-sub', email: 't2@a.com', name: 'Math Teacher', userType: 'SCHOOL_USER', role: 'TEACHER', tenantId: tenantA, schoolCode: 'SCHA' });
    const student1Jwt = signToken({ sub: 'user-stu-1', email: 'aarav@a.com', name: 'Aarav Verma', userType: 'SCHOOL_USER', role: 'STUDENT', tenantId: tenantA, schoolCode: 'SCHA' });
    const student2Jwt = signToken({ sub: 'user-stu-2', email: 'diya@a.com', name: 'Diya Nair', userType: 'SCHOOL_USER', role: 'STUDENT', tenantId: tenantA, schoolCode: 'SCHA' });
    const principalB = signToken({ sub: 'prin-b', email: 'prin@b.com', name: 'Principal B', userType: 'SCHOOL_USER', role: 'PRINCIPAL', tenantId: tenantB, schoolCode: 'SCHB' });

    // 1. Teacher assigned only to Maths gets 403 on Physics exam evaluation
    const scopeRes = await dispatch(app, 'GET', `/api/examinations/evaluation/exams/${examId}`, {
      headers: { authorization: `Bearer ${teacherWrongSub}` },
    });
    expect(scopeRes.status).toBe(403);

    // 2. Unfrozen AnswerKey rejects evaluation (409)
    const unfrozenRes = await dispatch(app, 'POST', `/api/examinations/evaluation/exams/${examId}/run`, {
      headers: { authorization: `Bearer ${principalA}` },
      jsonBody: {},
    });
    expect(unfrozenRes.status).toBe(409);

    // Freeze AnswerKey
    prisma.__store.answerKey.isFrozen = true;
    prisma.__store.answerKey.frozenAt = new Date();

    // 3. Student 1 has needsReview=true -> never silently marked incorrect; readiness shows NEEDS_REVIEW
    const ov1 = await dispatch(app, 'GET', `/api/examinations/evaluation/exams/${examId}`, {
      headers: { authorization: `Bearer ${teacherAssigned}` },
    });
    expect(ov1.status).toBe(200);
    expect(ov1.body.readinessSummary.needsReviewCount).toBe(1);
    expect(ov1.body.readinessSummary.readyCount).toBe(1);

    // Clear manual review for sr-1 (confirming printed 'B' on Set B)
    prisma.__store.scanPages[0].responses[0].needsReview = false;

    // 4. Concurrent processing guard rejects overlapping run (409)
    prisma.__store.evaluations.push({
      id: 'eval-inflight',
      tenantId: tenantA,
      examId,
      version: 99,
      status: 'EVALUATION_PROCESSING',
      isLockedForProcessing: true,
      answerKeyVersion: 1,
      totalStudents: 2,
      readyCount: 2,
      evaluatedCount: 0,
      failedCount: 0,
      pendingReviewCount: 0,
      pendingSubjectiveCount: 0,
    });
    const concRes = await dispatch(app, 'POST', `/api/examinations/evaluation/exams/${examId}/run`, {
      headers: { authorization: `Bearer ${principalA}` },
      jsonBody: {},
    });
    expect(concRes.status).toBe(409);
    prisma.__store.evaluations.pop();

    // 5. Run deterministic evaluation with Set B mapping & tolerance/subjective answers
    const runRes = await dispatch(app, 'POST', `/api/examinations/evaluation/exams/${examId}/run`, {
      headers: { authorization: `Bearer ${teacherAssigned}` },
      jsonBody: {
        directResponses: {
          'se-1': { 'eq-2': '9.85', 'eq-3': 'F = dP/dt derived cleanly' },
          'se-2': { 'eq-2': '11.2', 'eq-3': 'F = m' },
        },
      },
    });
    expect(runRes.status).toBe(200);
    const evalV1 = runRes.body.evaluation;
    expect(evalV1.status).toBe('RESULT_REVIEW'); // subjective grading pending!
    expect(evalV1.evaluatedCount).toBe(2);
    expect(evalV1.pendingSubjectiveCount).toBe(2);

    const resAarav = evalV1.studentResults.find((r: any) => r.studentId === 'stu-1');
    const resDiya = evalV1.studentResults.find((r: any) => r.studentId === 'stu-2');
    // Aarav: Set B printed 'B' -> canonical 'A' (+4), numeric 9.85 within 9.8+/-0.1 (+4), subj pending (0) => 8 marks
    expect(Number(resAarav.obtainedMarks)).toBe(8);
    // Diya: Set B printed 'C' -> canonical 'B' wrong (-1), numeric 11.2 wrong (-1), subj pending (0) => -2 marks
    expect(Number(resDiya.obtainedMarks)).toBe(-2);

    // 6. Duplicate evaluation prevented without reEvaluate/revision (409)
    const dupEvalRes = await dispatch(app, 'POST', `/api/examinations/evaluation/exams/${examId}/run`, {
      headers: { authorization: `Bearer ${principalA}` },
      jsonBody: {},
    });
    expect(dupEvalRes.status).toBe(409);

    // 7. Student cannot view unpublished results
    const prePubStu = await dispatch(app, 'GET', '/api/examinations/student/results', {
      headers: { authorization: `Bearer ${student1Jwt}` },
    });
    expect(prePubStu.status).toBe(200);
    expect(prePubStu.body.results).toHaveLength(0);

    // 8. Principal cannot approve while subjective grading pending (409)
    const blockedApprove = await dispatch(app, 'POST', `/api/examinations/evaluation/${evalV1.id}/approve`, {
      headers: { authorization: `Bearer ${principalA}` },
      jsonBody: {},
    });
    expect(blockedApprove.status).toBe(409);

    // 9. Teacher subjective grading validates maxMarks (reject > 5 with 400) & succeeds within bounds
    const subjItems = prisma.__store.questionEvaluations.filter((q: any) => q.needsManualGrading);
    expect(subjItems).toHaveLength(2);
    const subjAarav = subjItems.find((q: any) => q.studentExamResultId === resAarav.id);
    const subjDiya = subjItems.find((q: any) => q.studentExamResultId === resDiya.id);

    const badGrade = await dispatch(app, 'POST', `/api/examinations/evaluation/${evalV1.id}/grade`, {
      headers: { authorization: `Bearer ${teacherAssigned}` },
      jsonBody: { grades: [{ questionEvaluationId: subjAarav.id, marksAwarded: 9 }] },
    });
    expect(badGrade.status).toBe(400);

    const okGrade = await dispatch(app, 'POST', `/api/examinations/evaluation/${evalV1.id}/grade`, {
      headers: { authorization: `Bearer ${teacherAssigned}` },
      jsonBody: {
        grades: [
          { questionEvaluationId: subjAarav.id, marksAwarded: 4.5, feedback: 'Great derivation' },
          { questionEvaluationId: subjDiya.id, marksAwarded: 1, feedback: 'Incomplete law' },
        ],
      },
    });
    expect(okGrade.status).toBe(200);
    expect(okGrade.body.evaluation.status).toBe('EVALUATED');
    expect(okGrade.body.evaluation.pendingSubjectiveCount).toBe(0);

    // 10. Teacher blocked from approving/publishing (403); Principal approves then publishes
    const teacherApprove = await dispatch(app, 'POST', `/api/examinations/evaluation/${evalV1.id}/approve`, {
      headers: { authorization: `Bearer ${teacherAssigned}` },
      jsonBody: {},
    });
    expect(teacherApprove.status).toBe(403);

    const okApprove = await dispatch(app, 'POST', `/api/examinations/evaluation/${evalV1.id}/approve`, {
      headers: { authorization: `Bearer ${principalA}` },
      jsonBody: {},
    });
    expect(okApprove.status).toBe(200);

    const okPublish = await dispatch(app, 'POST', `/api/examinations/evaluation/${evalV1.id}/publish`, {
      headers: { authorization: `Bearer ${principalA}` },
      jsonBody: { notes: 'Term 1 Official Release' },
    });
    expect(okPublish.status).toBe(200);
    expect(okPublish.body.publication.version).toBe(1);

    // 11. Student 1 sees own published result (8 + 4.5 = 12.5/13 -> 96.15%, Grade A1, PASS) without AnswerKey exposure
    const stuList = await dispatch(app, 'GET', '/api/examinations/student/results', {
      headers: { authorization: `Bearer ${student1Jwt}` },
    });
    expect(stuList.status).toBe(200);
    expect(stuList.body.results).toHaveLength(1);
    expect(Number(stuList.body.results[0].obtainedMarks)).toBe(12.5);
    expect(stuList.body.results[0].grade).toBe('A1');
    expect(stuList.body.results[0].isPassed).toBe(true);

    const stuDetail = await dispatch(
      app,
      'GET',
      `/api/examinations/student/results/${resAarav.id}`,
      { headers: { authorization: `Bearer ${student1Jwt}` } }
    );
    expect(stuDetail.status).toBe(200);
    const detailText = JSON.stringify(stuDetail.body);
    expect(detailText).not.toContain('correctAnswerSnapshot');
    expect(detailText).not.toContain('correctOptionLabels');

    // Student 2 cannot read Student 1's published result (404)
    const snoopingRes = await dispatch(
      app,
      'GET',
      `/api/examinations/student/results/${resAarav.id}`,
      { headers: { authorization: `Bearer ${student2Jwt}` } }
    );
    expect(snoopingRes.status).toBe(404);

    // 12. Cross-tenant isolation: Principal B cannot view Tenant A evaluation
    const crossRes = await dispatch(app, 'GET', `/api/examinations/evaluation/exams/${examId}`, {
      headers: { authorization: `Bearer ${principalB}` },
    });
    expect(crossRes.status).toBe(404);

    // 13. Post-publication ResultRevision creates v2 while preserving published v1 snapshot intact
    const revRes = await dispatch(
      app,
      'POST',
      `/api/examinations/evaluation/exams/${examId}/revisions`,
      {
        headers: { authorization: `Bearer ${principalA}` },
        jsonBody: { reason: 'Rechecking request granted' },
      }
    );
    expect(revRes.status).toBe(201);
    expect(revRes.body.revision.previousVersion).toBe(1);
    expect(revRes.body.revision.newVersion).toBe(2);
    expect(prisma.__store.publications[0].isActive).toBe(true); // v1 preserved until v2 is approved & published

    // 14. All 4 PDF Reports return valid PDF bytes
    for (const url of [
      `/api/examinations/evaluation/results/${resAarav.id}/marksheet.pdf`,
      `/api/examinations/evaluation/exams/${examId}/reports/class-result-sheet.pdf`,
      `/api/examinations/evaluation/exams/${examId}/reports/subject-report.pdf`,
      `/api/examinations/evaluation/exams/${examId}/reports/exam-summary.pdf`,
    ]) {
      const pdfRes = await dispatch(app, 'GET', url, {
        headers: { authorization: `Bearer ${principalA}` },
      });
      expect(pdfRes.status).toBe(200);
      expect(pdfRes.headers['content-type']).toContain('application/pdf');
      expect(pdfRes.rawBytes.subarray(0, 5).toString('utf8')).toBe('%PDF-');
    }

    await app.close();
  }, 30000);
});
