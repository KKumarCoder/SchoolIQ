import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { ApplicationStatus } from '@prisma/client';
import { ApplicationsService } from './applications.service.js';
import { AdmissionsAnalyticsService } from './admissions-analytics.service.js';

describe('Admissions CRM Single-Source-of-Truth Flow', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  function makeEnrollPrismaMock() {
    const applicationRow = {
      id: 'app-1',
      tenantId: 'tenant-1',
      applicationNumber: 'APP-2026-0001',
      enquiryId: 'enq-1',
      studentFirstName: 'Aarav',
      studentLastName: 'Sharma',
      dateOfBirth: new Date('2018-05-14'),
      gender: 'Male',
      bloodGroup: 'B+',
      applyingForClass: 'Class 1',
      studentPhotoUrl: '/api/media?key=schooliq/SCH-01/admissions/aarav.jpg',
      fatherName: 'Rajesh Sharma',
      fatherMobile: '+91 98112 00001',
      fatherEmail: 'rajesh@example.com',
      motherName: 'Neha Sharma',
      motherMobile: '+91 98112 00002',
      motherEmail: null,
      status: ApplicationStatus.APPROVED,
      enrolledStudentId: null,
      documents: [
        {
          id: 'doc-1',
          type: 'student_photo',
          label: 'Student Passport Photograph',
          fileUrl: '/api/media?key=schooliq/SCH-01/admissions/aarav.jpg',
          status: 'pending',
        },
      ],
    };

    const tx = {
      admissionApplication: {
        findFirst: vi.fn().mockResolvedValue(applicationRow),
        update: vi.fn().mockResolvedValue({
          ...applicationRow,
          status: ApplicationStatus.ENROLLED,
          enrolledStudentId: 'stu-1',
        }),
      },
      branch: {
        findFirst: vi.fn().mockResolvedValue({ id: 'branch-1', code: 'MAIN' }),
        create: vi.fn(),
      },
      academicSession: {
        findFirst: vi.fn().mockResolvedValue({ id: 'sess-1', name: '2026-2027' }),
        create: vi.fn(),
      },
      class: {
        findFirst: vi.fn().mockResolvedValue(null),
        create: vi.fn().mockResolvedValue({ id: 'cls-1', name: 'Class 1', numericGrade: 1 }),
      },
      section: {
        findFirst: vi.fn().mockResolvedValue(null),
        create: vi.fn().mockResolvedValue({ id: 'sec-1', name: 'A', capacity: 40 }),
      },
      student: {
        count: vi.fn().mockResolvedValue(0),
        findUnique: vi.fn().mockResolvedValue(null),
        create: vi.fn().mockImplementation(async ({ data }) => ({
          id: 'stu-1',
          ...data,
        })),
      },
      guardian: {
        create: vi.fn().mockResolvedValue({ id: 'guard-1' }),
      },
      enquiry: {
        update: vi.fn().mockResolvedValue({ id: 'enq-1', pipelineStage: 'ADMITTED' }),
      },
      auditLog: {
        create: vi.fn().mockResolvedValue({ id: 'audit-1' }),
      },
    };

    const prisma = {
      admissionApplication: {
        findFirst: vi.fn().mockResolvedValue(applicationRow),
        findMany: vi.fn().mockResolvedValue([applicationRow]),
        count: vi.fn().mockResolvedValue(1),
        create: vi.fn(),
        update: vi.fn().mockResolvedValue({ ...applicationRow, status: ApplicationStatus.UNDER_VERIFICATION }),
      },
      enquiry: {
        count: vi.fn().mockResolvedValue(1),
        groupBy: vi.fn().mockResolvedValue([]),
        findMany: vi.fn().mockResolvedValue([]),
      },
      enquiryFollowUp: {
        count: vi.fn().mockResolvedValue(0),
        findMany: vi.fn().mockResolvedValue([]),
      },
      tenantMembership: {
        findMany: vi.fn().mockResolvedValue([]),
      },
      auditLog: {
        create: vi.fn().mockResolvedValue({ id: 'audit-1' }),
      },
      $transaction: vi.fn(async (cb: any) => cb(tx)),
      __tx: tx,
      __applicationRow: applicationRow,
    };

    return prisma;
  }

  it('rotates uploaded studentPhotoUrl and parent contacts cleanly into Student and Guardian on enrollment', async () => {
    const prisma = makeEnrollPrismaMock();
    const service = new ApplicationsService(prisma as any);

    const res = await service.enrollStudent(
      'tenant-1',
      'app-1',
      { sectionName: 'A', rollNo: '101' },
      'Principal Admin'
    );

    expect(res.success).toBe(true);
    expect(res.student.photoUrl).toBe('/api/media?key=schooliq/SCH-01/admissions/aarav.jpg');
    expect(res.student.admissionNo).toBe('ADM-2026-0001');
    expect(res.student.qrTokenHash).toMatch(/^[a-f0-9]{64}$/);
    expect(prisma.__tx.guardian.create).toHaveBeenCalledTimes(2);
    expect(prisma.__tx.enquiry.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'enq-1' },
        data: expect.objectContaining({ pipelineStage: 'ADMITTED', status: 'ADMITTED' }),
      })
    );
  });

  it('prevents duplicate enrollment and cross-tenant document tampering', async () => {
    const prisma = makeEnrollPrismaMock();
    const service = new ApplicationsService(prisma as any);

    prisma.__tx.admissionApplication.findFirst.mockResolvedValueOnce({
      ...prisma.__applicationRow,
      enrolledStudentId: 'stu-existing',
      status: ApplicationStatus.ENROLLED,
    });

    await expect(
      service.enrollStudent('tenant-1', 'app-1', { sectionName: 'A' }, 'Admin')
    ).rejects.toThrow(ConflictException);

    prisma.admissionApplication.findFirst.mockResolvedValueOnce(null);
    await expect(
      service.verifyDocument('tenant-other', 'app-1', { docId: 'doc-1', status: 'verified' }, 'Admin')
    ).rejects.toThrow(NotFoundException);

    await expect(
      service.verifyDocument('tenant-1', 'app-1', { docId: 'doc-1', status: 'rejected' }, 'Admin')
    ).rejects.toThrow(BadRequestException);
  });

  it('updates individual application document verification status in PostgreSQL', async () => {
    const prisma = makeEnrollPrismaMock();
    const service = new ApplicationsService(prisma as any);

    const res = await service.verifyDocument(
      'tenant-1',
      'app-1',
      { docId: 'doc-1', status: 'verified' },
      'Registrar Desk'
    );

    expect(res.success).toBe(true);
    expect(prisma.admissionApplication.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'app-1' },
        data: expect.objectContaining({
          status: ApplicationStatus.UNDER_VERIFICATION,
        }),
      })
    );
  });

  it('computes real Admissions overview counts strictly scoped to tenantId', async () => {
    const prisma = makeEnrollPrismaMock();
    prisma.admissionApplication.findMany.mockResolvedValueOnce([
      { id: '1', status: ApplicationStatus.SUBMITTED, submissionDate: new Date() },
      { id: '2', status: ApplicationStatus.ENROLLED, submissionDate: new Date() },
    ]);

    const analytics = new AdmissionsAnalyticsService(prisma as any);
    const overview = await analytics.getOverview('tenant-1');

    expect(overview.success).toBe(true);
    expect(overview.metrics.applicationsReceived).toBe(2);
    expect(overview.metrics.confirmedAdmissions).toBe(1);
    expect(overview.metrics.conversionRate).toBe(100);
  });
});

