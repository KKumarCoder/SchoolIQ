import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { resolveSchoolTenantId } from '../auth/tenant-context.util.js';
import type { JwtPayload } from '../auth/jwt.util.js';
import { SubjectsService } from './subjects.service.js';
import { QuestionsService } from './questions.service.js';
import { ExamsService } from './exams.service.js';
import {
  EXAM_STAFF_ROLES,
  sanitizePagination,
} from './examination-access.util.js';

describe('Examination Phase 1 Backend Foundation', () => {
  const teacherActor: JwtPayload = {
    sub: 'user-teacher-1',
    email: 'teacher@schoolA.edu',
    name: 'Asha Teacher',
    userType: 'SCHOOL_USER',
    role: 'TEACHER',
    tenantId: 'tenant-A',
    schoolCode: 'SCHA',
  };

  const principalActor: JwtPayload = {
    sub: 'user-principal-1',
    email: 'principal@schoolA.edu',
    name: 'Vikram Principal',
    userType: 'SCHOOL_USER',
    role: 'PRINCIPAL',
    tenantId: 'tenant-A',
    schoolCode: 'SCHA',
  };

  const studentActor: JwtPayload = {
    sub: 'user-student-1',
    email: 'student@schoolA.edu',
    name: 'Riya Student',
    userType: 'SCHOOL_USER',
    role: 'STUDENT',
    tenantId: 'tenant-A',
    schoolCode: 'SCHA',
  };

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('enforces strict tenant isolation and blocks Super Admin / cross-tenant overrides', () => {
    const superAdmin: JwtPayload = {
      sub: 'master-1',
      email: 'admin@anvayrobo.com',
      name: 'Super Admin',
      userType: 'MASTER_ADMIN',
      role: 'PLATFORM_SUPER_ADMIN',
      tenantId: null,
      schoolCode: null,
    };

    expect(() => resolveSchoolTenantId(superAdmin)).toThrow(ForbiddenException);
    expect(() => resolveSchoolTenantId(teacherActor, 'tenant-B')).toThrow(ForbiddenException);
    expect(resolveSchoolTenantId(teacherActor, 'tenant-A')).toBe('tenant-A');
  });

  it('blocks STUDENT role from accessing AnswerKey or staff routes via RolesGuard', () => {
    const reflector = {
      getAllAndOverride: vi.fn().mockReturnValue([...EXAM_STAFF_ROLES]),
    } as unknown as Reflector;
    const guard = new RolesGuard(reflector);

    const mockContext = (user: JwtPayload) =>
      ({
        getHandler: () => ({}),
        getClass: () => ({}),
        switchToHttp: () => ({
          getRequest: () => ({ user }),
        }),
      }) as any;

    expect(guard.canActivate(mockContext(teacherActor))).toBe(true);
    expect(() => guard.canActivate(mockContext(studentActor))).toThrow(ForbiddenException);
  });

  it('blocks all Examination services when module is disabled in TenantModule', async () => {
    const prismaMock = {
      tenantModule: {
        findFirst: vi.fn().mockResolvedValue({ isEnabled: false }),
      },
    } as any;

    const subjects = new SubjectsService(prismaMock);
    await expect(subjects.list('tenant-A', {})).rejects.toThrow(ForbiddenException);
  });

  it('supports paginated Subject listing and rejects duplicate subject codes per tenant', async () => {
    const prismaMock = {
      tenantModule: { findFirst: vi.fn().mockResolvedValue({ isEnabled: true }) },
      subject: {
        count: vi.fn().mockResolvedValue(25),
        findMany: vi.fn().mockResolvedValue([{ id: 'sub-1', name: 'Maths', code: 'MATH' }]),
        findFirst: vi.fn().mockResolvedValue({ id: 'existing-sub' }),
      },
    } as any;

    const service = new SubjectsService(prismaMock);
    const listRes = await service.list('tenant-A', { page: '2', limit: '10' });
    expect(listRes.page).toBe(2);
    expect(listRes.limit).toBe(10);
    expect(listRes.totalPages).toBe(3);

    await expect(
      service.create('tenant-A', teacherActor, { name: 'Mathematics', code: 'MATH' })
    ).rejects.toThrow(ConflictException);
  });

  it('validates MCQ options and preserves immutable question versions', async () => {
    const prismaMock = {
      tenantModule: { findFirst: vi.fn().mockResolvedValue({ isEnabled: true }) },
      question: {
        findFirst: vi
          .fn()
          .mockResolvedValueOnce({
            id: 'q-1',
            tenantId: 'tenant-A',
            subjectId: 'sub-1',
            classId: 'cls-1',
            questionType: 'MCQ',
            prompt: '2 + 2 = ?',
            difficulty: 'EASY',
            marks: 1,
            negativeMarks: 0,
            tags: [],
            version: 1,
            parentQuestionId: null,
            options: [
              { label: 'A', optionText: '3', isCorrect: false },
              { label: 'B', optionText: '4', isCorrect: true },
            ],
          })
          .mockResolvedValueOnce({ version: 1 }),
      },
      $transaction: vi.fn(async (cb: (tx: any) => Promise<any>) => {
        const tx = {
          question: {
            update: vi.fn().mockResolvedValue({ id: 'q-1', isActive: false }),
            create: vi.fn().mockImplementation(async ({ data }) => ({
              id: 'q-2',
              ...data,
            })),
          },
          auditLog: { create: vi.fn().mockResolvedValue({ id: 'log-1' }) },
        };
        return cb(tx);
      }),
    } as any;

    const service = new QuestionsService(prismaMock);

    // Reject single-choice MCQ with multiple correct options
    await expect(
      service.create('tenant-A', teacherActor, {
        subjectId: 'sub-1',
        questionType: 'MCQ',
        prompt: 'Pick one',
        options: [
          { label: 'A', optionText: '1', isCorrect: true },
          { label: 'B', optionText: '2', isCorrect: true },
        ],
      })
    ).rejects.toThrow(BadRequestException);

    const versionRes = await service.createNewVersion('tenant-A', 'q-1', teacherActor, {
      prompt: 'What is 2 + 2?',
    });
    expect(versionRes.question.version).toBe(2);
    expect(versionRes.question.parentQuestionId).toBe('q-1');
  });

  it('prevents creating Exams with cross-tenant Class/Subject references', async () => {
    const prismaMock = {
      tenantModule: { findFirst: vi.fn().mockResolvedValue({ isEnabled: true }) },
      academicSession: { findFirst: vi.fn().mockResolvedValue({ id: 'sess-A' }) },
      class: { findFirst: vi.fn().mockResolvedValue(null) }, // Class from Tenant B missing in Tenant A!
      subject: { findFirst: vi.fn().mockResolvedValue({ id: 'sub-A' }) },
    } as any;

    const service = new ExamsService(prismaMock);
    await expect(
      service.create('tenant-A', teacherActor, {
        title: 'Mid Term Maths',
        academicSessionId: 'sess-A',
        classId: 'cls-from-tenant-B',
        subjectId: 'sub-A',
      })
    ).rejects.toThrow(NotFoundException);
  });

  it('generates PaperSets A/B, protects frozen AnswerKeys, and allows Principal-only revisions', async () => {
    const prismaMock = {
      tenantModule: { findFirst: vi.fn().mockResolvedValue({ isEnabled: true }) },
      exam: {
        findFirst: vi
          .fn()
          .mockResolvedValueOnce({
            id: 'exam-1',
            tenantId: 'tenant-A',
            status: 'DRAFT',
            paperSets: [],
            examQuestions: [
              {
                id: 'eq-1',
                questionNumber: 1,
                questionId: 'q-1',
                marks: 1,
                negativeMarks: 0,
                question: { options: [{ label: 'A' }, { label: 'B' }] },
              },
            ],
          })
          .mockResolvedValue({
            id: 'exam-1',
            tenantId: 'tenant-A',
            examQuestions: [{ id: 'eq-1', questionId: 'q-1', questionNumber: 1, marks: 1, negativeMarks: 0 }],
          }),
      },
      answerKey: {
        findFirst: vi.fn().mockResolvedValue({
          id: 'ak-1',
          version: 1,
          isFrozen: true,
        }),
      },
      $transaction: vi.fn(async (cb: (tx: any) => Promise<any>) => {
        const tx = {
          paperSet: {
            upsert: vi.fn().mockImplementation(async ({ create }) => create),
          },
          answerKey: {
            updateMany: vi.fn().mockResolvedValue({ count: 1 }),
            create: vi.fn().mockImplementation(async ({ data }) => ({
              id: 'ak-2',
              ...data,
            })),
          },
          auditLog: { create: vi.fn().mockResolvedValue({ id: 'log-1' }) },
        };
        return cb(tx);
      }),
    } as any;

    const service = new ExamsService(prismaMock);
    const setsRes = await service.generatePaperSets('tenant-A', 'exam-1', teacherActor, {
      setCodes: ['A', 'B'],
      shuffleOptions: true,
    });
    expect(setsRes.paperSets).toHaveLength(2);
    expect(setsRes.paperSets[0].setCode).toBe('A');

    // Silent overwrite blocked once frozen
    await expect(
      service.upsertAnswerKey('tenant-A', 'exam-1', teacherActor, {
        entries: [{ examQuestionId: 'eq-1', correctOptionLabels: ['B'] }],
      })
    ).rejects.toThrow(ConflictException);

    // Teacher cannot revise a frozen key even with createRevision=true
    await expect(
      service.upsertAnswerKey('tenant-A', 'exam-1', teacherActor, {
        createRevision: true,
        reason: 'Typo',
        entries: [{ examQuestionId: 'eq-1', correctOptionLabels: ['B'] }],
      })
    ).rejects.toThrow(ForbiddenException);

    // Principal CAN publish audited revision v2
    const revRes = await service.upsertAnswerKey('tenant-A', 'exam-1', principalActor, {
      createRevision: true,
      reason: 'Board key correction approved by Principal',
      entries: [{ examQuestionId: 'eq-1', correctOptionLabels: ['B'] }],
    });
    expect(revRes.answerKey.version).toBe(2);
  });

  it('never exposes isCorrect, explanation, or AnswerKey in student-safe paper query', async () => {
    let capturedSelect: any = null;
    const prismaMock = {
      tenantModule: { findFirst: vi.fn().mockResolvedValue({ isEnabled: true }) },
      exam: {
        findFirst: vi.fn().mockImplementation(async ({ select }) => {
          capturedSelect = select;
          return {
            id: 'exam-1',
            title: 'Annual Maths',
            status: 'PUBLISHED',
            sections: [{ id: 'sec-1', code: 'A', title: 'Section A' }],
            examQuestions: [
              {
                id: 'eq-1',
                questionNumber: 1,
                question: {
                  id: 'q-1',
                  questionType: 'MCQ',
                  prompt: '2+2?',
                  options: [
                    { id: 'opt-1', label: 'A', optionText: '3' },
                    { id: 'opt-2', label: 'B', optionText: '4' },
                  ],
                },
              },
            ],
          };
        }),
      },
      auditLog: { create: vi.fn().mockResolvedValue({ id: 'log-1' }) },
    } as any;

    const service = new ExamsService(prismaMock);
    const res = await service.getStudentSafePaper('tenant-A', 'exam-1', studentActor);

    expect(res.success).toBe(true);
    expect(capturedSelect.answerKeys).toBeUndefined();
    const optSelect =
      capturedSelect.examQuestions.select.question.select.options.select;
    expect(optSelect.isCorrect).toBeUndefined();
    expect(capturedSelect.examQuestions.select.question.select.explanation).toBeUndefined();
    expect(JSON.stringify(res)).not.toContain('isCorrect');
  });

  it('clamps pagination bounds safely', () => {
    expect(sanitizePagination('-5', '500')).toEqual({ page: 1, limit: 100, skip: 0 });
    expect(sanitizePagination('3', '15')).toEqual({ page: 3, limit: 15, skip: 30 });
  });

  it('supports draft exam updates, question reordering, and blocks edits after finalization', async () => {
    const prismaMock = {
      tenantModule: { findFirst: vi.fn().mockResolvedValue({ isEnabled: true }) },
      exam: {
        findFirst: vi
          .fn()
          .mockResolvedValueOnce({
            id: 'exam-1',
            tenantId: 'tenant-A',
            title: 'Old Title',
            status: 'DRAFT',
            examType: 'MID_TERM',
            examDate: null,
            durationMinutes: 180,
            maxMarks: 100,
            passingMarks: 33,
            defaultNegativeMarks: 0,
            negativeMarkingEnabled: false,
          })
          .mockResolvedValueOnce({
            id: 'exam-2',
            tenantId: 'tenant-A',
            status: 'FINALIZED',
          })
          .mockResolvedValueOnce({
            id: 'exam-1',
            tenantId: 'tenant-A',
            status: 'DRAFT',
          }),
        update: vi.fn().mockResolvedValue({
          id: 'exam-1',
          title: 'Updated Maths Mid-Term',
        }),
      },
      examQuestion: {
        findMany: vi.fn().mockResolvedValue([
          { id: 'eq-1', sectionId: 'sec-1' },
          { id: 'eq-2', sectionId: 'sec-1' },
        ]),
      },
      $transaction: vi.fn(async (cb: (tx: any) => Promise<any>) => {
        const tx = {
          examQuestion: {
            update: vi.fn().mockResolvedValue({}),
            aggregate: vi.fn().mockResolvedValue({ _sum: { marks: 5 } }),
          },
          examSection: {
            findMany: vi.fn().mockResolvedValue([{ id: 'sec-1' }]),
            update: vi.fn().mockResolvedValue({}),
          },
          auditLog: { create: vi.fn().mockResolvedValue({ id: 'log-1' }) },
        };
        return cb(tx);
      }),
      auditLog: { create: vi.fn().mockResolvedValue({ id: 'log-1' }) },
    } as any;

    const service = new ExamsService(prismaMock);

    const draftRes = await service.updateDraft('tenant-A', 'exam-1', teacherActor, {
      title: 'Updated Maths Mid-Term',
    });
    expect(draftRes.exam.title).toBe('Updated Maths Mid-Term');

    await expect(
      service.updateDraft('tenant-A', 'exam-2', teacherActor, { title: 'Sneaky Edit' })
    ).rejects.toThrow(ConflictException);

    const reorderRes = await service.reorderExamQuestions('tenant-A', 'exam-1', teacherActor, {
      items: [
        { examQuestionId: 'eq-2', sectionId: 'sec-1' },
        { examQuestionId: 'eq-1', sectionId: 'sec-1' },
      ],
    });
    expect(reorderRes.success).toBe(true);
  });

  it('lists exam-scoped students by default and all active school students when scope=all', async () => {
    const findManyMock = vi
      .fn()
      .mockResolvedValueOnce([
        {
          id: 'stu-sec-1',
          firstName: 'Kavya',
          lastName: 'Rao',
          rollNo: '1',
          admissionNo: 'ADM-01',
          section: { id: 'sec-8a', name: 'A', class: { id: 'cls-8', name: 'Class 8' } },
        },
      ])
      .mockResolvedValueOnce([
        {
          id: 'stu-sec-1',
          firstName: 'Kavya',
          lastName: 'Rao',
          rollNo: '1',
          admissionNo: 'ADM-01',
          section: { id: 'sec-8a', name: 'A', class: { id: 'cls-8', name: 'Class 8' } },
        },
        {
          id: 'stu-expo-2',
          firstName: 'Rohan',
          lastName: 'Expo',
          rollNo: '101',
          admissionNo: 'EXPO-101',
          section: { id: 'sec-expo', name: 'A', class: { id: 'cls-expo', name: 'Expo STEM' } },
        },
      ]);

    const prismaMock = {
      tenantModule: { findFirst: vi.fn().mockResolvedValue({ isEnabled: true }) },
      exam: {
        findFirst: vi.fn().mockResolvedValue({
          id: 'exam-1',
          sectionId: 'sec-8a',
          class: { id: 'cls-8', name: 'Class 8', sections: [{ id: 'sec-8a', name: 'A' }] },
        }),
      },
      student: { findMany: findManyMock },
    } as any;

    const service = new ExamsService(prismaMock);

    const examScoped = await service.listEligibleStudents('tenant-A', 'exam-1');
    expect(examScoped.students).toHaveLength(1);
    expect(findManyMock).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        where: {
          tenantId: 'tenant-A',
          recordType: 'REGULAR',
          sectionId: { in: ['sec-8a'] },
          status: 'ACTIVE',
        },
      })
    );

    const allScoped = await service.listEligibleStudents('tenant-A', 'exam-1', undefined, 'all');
    expect(allScoped.students).toHaveLength(2);
    expect(findManyMock).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        where: { tenantId: 'tenant-A', recordType: 'REGULAR', status: 'ACTIVE' },
      })
    );

    findManyMock.mockResolvedValueOnce([
      {
        id: 'stu-expo-9',
        firstName: 'Meera',
        lastName: 'Expo',
        rollNo: '901',
        admissionNo: 'EXP-2026-0001',
        recordType: 'EXAM_CANDIDATE',
        expoCampaign: 'STEM Expo 2026',
        externalSchoolName: 'City Model School',
        section: { id: 'sec-expo', name: 'A', class: { id: 'cls-expo', name: 'Expo Participant' } },
      },
    ]);
    const expoScoped = await service.listEligibleStudents('tenant-A', 'exam-1', undefined, 'expo');
    expect(expoScoped.students).toHaveLength(1);
    expect(findManyMock).toHaveBeenNthCalledWith(
      3,
      expect.objectContaining({
        where: { tenantId: 'tenant-A', recordType: 'EXAM_CANDIDATE', status: 'ACTIVE' },
      })
    );
  });

  it('imports Expo candidates strictly as EXAM_CANDIDATE (EXP- IDs) and promotes cleanly to REGULAR', async () => {
    const txImport = {
      exam: {
        findFirst: vi.fn().mockResolvedValue({
          id: 'exam-olympiad',
          title: 'SHREE2027 Olympiad',
          class: { name: 'Class 8' },
          paperSets: [{ id: 'set-a', setCode: 'A' }],
        }),
      },
      branch: { findFirst: vi.fn().mockResolvedValue({ id: 'b-1', name: 'Main' }) },
      academicSession: { findFirst: vi.fn().mockResolvedValue({ id: 's-1', name: '2026-2027' }) },
      class: { findFirst: vi.fn().mockResolvedValue({ id: 'cls-8', name: 'Class 8' }) },
      section: { findFirst: vi.fn().mockResolvedValue({ id: 'sec-a', name: 'A' }) },
      student: {
        count: vi.fn().mockResolvedValue(4),
        findMany: vi.fn().mockResolvedValue([]),
        createManyAndReturn: vi.fn().mockImplementation(async ({ data }) =>
          data.map((d: any, idx: number) => ({
            id: `expo-stu-${idx + 1}`,
            admissionNo: d.admissionNo,
            firstName: d.firstName,
            lastName: d.lastName,
            rollNo: d.rollNo,
            sectionId: d.sectionId,
          }))
        ),
      },
      guardian: { createMany: vi.fn().mockResolvedValue({ count: 1 }) },
      studentExam: { createMany: vi.fn().mockResolvedValue({ count: 1 }) },
      auditLog: { create: vi.fn().mockResolvedValue({ id: 'log-expo-1' }) },
    };

    const prismaMock = {
      tenantModule: { findFirst: vi.fn().mockResolvedValue({ isEnabled: true }) },
      $transaction: vi.fn(async (cb: (client: any) => Promise<any>) => cb(txImport)),
      student: {
        findFirst: vi.fn().mockResolvedValue({
          id: 'expo-stu-1',
          tenantId: 'tenant-A',
          sectionId: 'sec-a',
          admissionNo: 'EXP-2026-0005',
          recordType: 'EXAM_CANDIDATE',
          expoCampaign: 'SHREE2027 Expo',
          firstName: 'Karan',
          lastName: 'Gill',
          section: { name: 'A', class: { name: 'Class 8' } },
        }),
      },
    } as any;

    const service = new ExamsService(prismaMock);
    const importRes = await service.importExpoCandidates(
      'tenant-A',
      'exam-olympiad',
      principalActor,
      {
        expoCampaign: 'SHREE2027 Expo',
        rows: [
          {
            studentName: 'Karan Gill',
            externalSchoolName: 'Navodaya Academy',
            guardianMobile: '9988776655',
          },
        ],
      }
    );

    expect(importRes.success).toBe(true);
    expect(importRes.recordType).toBe('EXAM_CANDIDATE');
    expect(importRes.importedCount).toBe(1);
    expect(txImport.student.createManyAndReturn).toHaveBeenCalledWith(
      expect.objectContaining({
        data: [
          expect.objectContaining({
            recordType: 'EXAM_CANDIDATE',
            expoCampaign: 'SHREE2027 Expo',
            externalSchoolName: 'Navodaya Academy',
            admissionNo: expect.stringMatching(/^EXP-\d{4}-\d{4}$/),
          }),
        ],
      })
    );

    // Promote Expo Candidate to Regular School Student
    const txPromote = {
      student: {
        count: vi.fn().mockResolvedValue(2),
        findUnique: vi.fn().mockResolvedValue(null),
        update: vi.fn().mockResolvedValue({
          id: 'expo-stu-1',
          firstName: 'Karan',
          lastName: 'Gill',
          admissionNo: 'ADM-2026-0003',
          recordType: 'REGULAR',
        }),
      },
      auditLog: { create: vi.fn().mockResolvedValue({ id: 'log-prom-1' }) },
    };
    prismaMock.$transaction = vi.fn(async (cb: (client: any) => Promise<any>) => cb(txPromote));

    const promoRes = await service.promoteExpoCandidate(
      'tenant-A',
      'expo-stu-1',
      principalActor
    );
    expect(promoRes.success).toBe(true);
    expect(txPromote.student.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ recordType: 'REGULAR' }),
      })
    );
  });
});

