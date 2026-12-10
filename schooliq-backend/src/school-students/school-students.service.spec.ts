import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { SchoolStudentsService } from './school-students.service.js';
import { parseNumericGrade } from './student-enrollment.helper.js';

describe('SchoolStudentsService Direct Admission & Meta', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('parses custom school class names accurately into numericGrade', () => {
    expect(parseNumericGrade('Montessori Pre-KG')).toBe(0);
    expect(parseNumericGrade('LKG Tulip')).toBe(-2);
    expect(parseNumericGrade('UKG')).toBe(-1);
    expect(parseNumericGrade('Grade IV - Section Rose')).toBe(1);
    expect(parseNumericGrade('Class 7-Ruby')).toBe(7);
  });

  it('returns school-scoped registration metadata with custom suggestions', async () => {
    const prismaMock = {
      tenant: {
        findUnique: vi.fn().mockResolvedValue({
          id: 'tenant-1',
          name: 'Apex International Academy',
          schoolCode: 'APEX01',
          affiliationBoard: 'CBSE',
          city: 'Jaipur',
          state: 'Rajasthan',
        }),
      },
      branch: {
        findMany: vi.fn().mockResolvedValue([{ id: 'b-1', name: 'Main Wing', code: 'MAIN', isMain: true }]),
      },
      academicSession: {
        findMany: vi.fn().mockResolvedValue([{ id: 's-1', name: '2026-2027', isCurrent: true }]),
      },
      class: {
        findMany: vi.fn().mockResolvedValue([
          { name: 'Grade 4-Ruby', sections: [{ name: 'Lotus' }] },
        ]),
      },
      student: {
        findMany: vi.fn().mockResolvedValue([
          {
            admissionNo: 'ADM-2026-0001',
            houseName: 'Tagore House',
            board: 'CBSE',
            extendedProfile: {
              transport: { area: 'Vaishali Nagar', route: 'Route 09 - West' },
            },
          },
        ]),
      },
    } as any;

    const service = new SchoolStudentsService(prismaMock);
    const result = await service.getRegistrationMeta('tenant-1');

    expect(result.school.name).toBe('Apex International Academy');
    expect(result.lastAdmissionNo).toBe('ADM-2026-0001');
    expect(result.nextSuggestedAdmissionNo).toBe('ADM-2026-0002');
    expect(result.suggestions.classes).toEqual(['Grade 4-Ruby']);
    expect(result.suggestions.sections).toEqual(['Lotus']);
    expect(result.suggestions.houses).toEqual(['Tagore House']);
    expect(result.suggestions.transportAreas).toEqual(['Vaishali Nagar']);
    expect(result.suggestions.transportRoutes).toEqual(['Route 09 - West']);
  });

  it('creates custom Class/Section/House/Transport student directly and links optional Enquiry', async () => {
    const tx = {
      student: {
        findUnique: vi.fn().mockResolvedValue(null),
        count: vi.fn().mockResolvedValue(2),
        create: vi.fn().mockImplementation(async ({ data }) => ({
          id: 'stu-99',
          ...data,
        })),
      },
      branch: {
        findFirst: vi.fn().mockResolvedValue({ id: 'branch-1', name: 'Main Wing' }),
        create: vi.fn(),
      },
      academicSession: {
        findFirst: vi.fn().mockResolvedValue({ id: 'sess-1', name: '2026-2027' }),
        create: vi.fn(),
      },
      class: {
        findFirst: vi.fn().mockResolvedValue(null),
        create: vi.fn().mockResolvedValue({ id: 'cls-new', name: 'Grade IV-Star', numericGrade: 4 }),
      },
      section: {
        findFirst: vi.fn().mockResolvedValue(null),
        create: vi.fn().mockResolvedValue({ id: 'sec-new', name: 'Lotus', capacity: 40 }),
      },
      guardian: {
        create: vi.fn().mockResolvedValue({ id: 'guard-1' }),
      },
      enquiry: {
        findFirst: vi.fn().mockResolvedValue({
          id: 'enq-5',
          tenantId: 'tenant-1',
          application: null,
        }),
        update: vi.fn().mockResolvedValue({ id: 'enq-5', pipelineStage: 'ADMITTED' }),
      },
      admissionApplication: {
        count: vi.fn().mockResolvedValue(0),
        create: vi.fn().mockResolvedValue({ id: 'app-linked' }),
      },
      auditLog: {
        create: vi.fn().mockResolvedValue({ id: 'log-1' }),
      },
    };

    const prismaMock = {
      $transaction: vi.fn(async (cb: (client: any) => Promise<any>) => cb(tx)),
    } as any;

    const service = new SchoolStudentsService(prismaMock);
    const res = await service.directAdmission(
      'tenant-1',
      {
        studentName: 'Ananya Verma',
        fatherName: 'Suresh Verma',
        motherName: 'Pooja Verma',
        guardianMobile: '9876543210',
        className: 'Grade IV-Star',
        sectionName: 'Lotus',
        houseName: 'Tagore House',
        isTransportRequired: true,
        transportArea: 'Malviya Nagar',
        transportRoute: 'Route 12',
        photoUrl: '/api/media?key=schooliq/APEX01/photo.jpg',
        enquiryId: 'enq-5',
      },
      'principal@apex.edu'
    );

    expect(res.success).toBe(true);
    expect(tx.class.create).toHaveBeenCalled();
    expect(tx.section.create).toHaveBeenCalled();
    expect(tx.student.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          houseName: 'Tagore House',
          transportOpted: true,
          photoUrl: '/api/media?key=schooliq/APEX01/photo.jpg',
        }),
      })
    );
    expect(tx.guardian.create).toHaveBeenCalledTimes(2);
    expect(tx.enquiry.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { pipelineStage: 'ADMITTED', status: 'ADMITTED' },
      })
    );
  });

  it('rejects duplicate custom admissionNo for the same school', async () => {
    const tx = {
      student: {
        findUnique: vi.fn().mockResolvedValue({ id: 'existing-student' }),
      },
    };
    const prismaMock = {
      $transaction: vi.fn(async (cb: (client: any) => Promise<any>) => cb(tx)),
    } as any;

    const service = new SchoolStudentsService(prismaMock);
    await expect(
      service.directAdmission(
        'tenant-1',
        {
          studentName: 'Kabir',
          fatherName: 'Rohit',
          guardianMobile: '9876543210',
          className: 'Grade 1',
          admissionNo: 'ADM-2026-0001',
        },
        'admin'
      )
    ).rejects.toThrow(ConflictException);
  });

  it('throws BadRequestException when mandatory fields are missing', async () => {
    const service = new SchoolStudentsService({} as any);
    await expect(
      service.directAdmission('tenant-1', { studentName: '' }, 'admin')
    ).rejects.toThrow(BadRequestException);
  });

  it('throws NotFoundException when enquiryId does not belong to school', async () => {
    const tx = {
      student: { findUnique: vi.fn().mockResolvedValue(null), count: vi.fn().mockResolvedValue(0) },
      branch: { findFirst: vi.fn().mockResolvedValue({ id: 'b-1' }) },
      academicSession: { findFirst: vi.fn().mockResolvedValue({ id: 's-1', name: '2026-2027' }) },
      class: { findFirst: vi.fn().mockResolvedValue({ id: 'c-1', name: 'Class 1' }) },
      section: { findFirst: vi.fn().mockResolvedValue({ id: 'sec-1', name: 'A' }) },
      enquiry: { findFirst: vi.fn().mockResolvedValue(null) },
    };
    const prismaMock = {
      $transaction: vi.fn(async (cb: (client: any) => Promise<any>) => cb(tx)),
    } as any;
    const service = new SchoolStudentsService(prismaMock);

    await expect(
      service.directAdmission(
        'tenant-1',
        {
          studentName: 'Rohan',
          fatherName: 'Mohan',
          guardianMobile: '9999999999',
          className: 'Class 1',
          enquiryId: 'foreign-enq',
        },
        'admin'
      )
    ).rejects.toThrow(NotFoundException);
  });
});

describe('SchoolStudentsService Bulk Import', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('rejects empty batch or batches over 500 rows', async () => {
    const service = new SchoolStudentsService({} as any);
    await expect(service.bulkImport('tenant-1', { rows: [] }, 'admin')).rejects.toThrow(
      BadRequestException
    );
    const overLimit = Array.from({ length: 501 }, () => ({
      studentName: 'Student',
      className: 'Class 8',
    }));
    await expect(
      service.bulkImport('tenant-1', { rows: overLimit }, 'admin')
    ).rejects.toThrow(BadRequestException);
  });

  it('throws NotFoundException when assignToExamId does not belong to school', async () => {
    const tx = {
      exam: { findFirst: vi.fn().mockResolvedValue(null) },
    };
    const prismaMock = {
      $transaction: vi.fn(async (cb: (client: any) => Promise<any>) => cb(tx)),
    } as any;

    const service = new SchoolStudentsService(prismaMock);
    await expect(
      service.bulkImport(
        'tenant-1',
        {
          rows: [{ studentName: 'Aarav Sharma', className: 'Class 8' }],
          assignToExamId: 'foreign-exam',
        },
        'admin'
      )
    ).rejects.toThrow(NotFoundException);
  });

  it('imports valid rows, skips duplicates cleanly, assigns exam paper sets round-robin, and emits ONE summary notification', async () => {
    const tx = {
      exam: {
        findFirst: vi.fn().mockResolvedValue({
          id: 'exam-1',
          title: 'Expo STEM Olympiad 2026',
          paperSets: [
            { id: 'set-a', setCode: 'A' },
            { id: 'set-b', setCode: 'B' },
          ],
        }),
      },
      branch: {
        findFirst: vi.fn().mockResolvedValue({ id: 'branch-1', name: 'Main Wing' }),
      },
      academicSession: {
        findFirst: vi.fn().mockResolvedValue({ id: 'sess-1', name: '2026-2027' }),
      },
      class: {
        findFirst: vi.fn().mockResolvedValue({ id: 'cls-8', name: 'Class 8' }),
      },
      section: {
        findFirst: vi.fn().mockResolvedValue({ id: 'sec-a', name: 'A' }),
      },
      student: {
        findMany: vi
          .fn()
          .mockResolvedValueOnce([{ admissionNo: 'EXPO-EXISTS' }])
          .mockResolvedValueOnce([]),
        count: vi.fn().mockResolvedValue(10),
        createManyAndReturn: vi.fn().mockImplementation(async ({ data }) =>
          data.map((d: any, idx: number) => ({
            id: `stu-${idx + 1}`,
            admissionNo: d.admissionNo,
            firstName: d.firstName,
            lastName: d.lastName,
            rollNo: d.rollNo,
            sectionId: d.sectionId,
          }))
        ),
      },
      guardian: {
        createMany: vi.fn().mockResolvedValue({ count: 2 }),
      },
      studentExam: {
        createMany: vi.fn().mockResolvedValue({ count: 2 }),
      },
      auditLog: {
        create: vi.fn().mockResolvedValue({ id: 'audit-bulk-1' }),
      },
    };

    const prismaMock = {
      $transaction: vi.fn(async (cb: (client: any) => Promise<any>) => cb(tx)),
    } as any;
    const notificationsMock = {
      emit: vi.fn().mockResolvedValue(undefined),
    } as any;

    const service = new SchoolStudentsService(prismaMock, notificationsMock);
    const res = await service.bulkImport(
      'tenant-1',
      {
        defaultClassName: 'Class 8',
        defaultSectionName: 'A',
        assignToExamId: 'exam-1',
        distributePaperSets: true,
        sourceLabel: 'Delhi STEM Expo 2026',
        rows: [
          {
            studentName: 'Aarav Sharma',
            fatherName: 'Rajesh Sharma',
            guardianMobile: '9876500001',
            rollNo: '101',
            dateOfBirth: '15/08/2013',
          },
          {
            studentName: 'Duplicate Student',
            admissionNo: 'EXPO-EXISTS',
            fatherName: 'Test',
          },
          {
            studentName: 'Diya Patel',
            fatherName: 'Nilesh Patel',
            guardianMobile: '9876500002',
            rollNo: '102',
            gender: 'Female',
          },
          {
            studentName: '',
            className: 'Class 8',
          },
        ],
      },
      'principal@school.edu'
    );

    expect(res.success).toBe(true);
    expect(res.recordType).toBe('REGULAR');
    expect(res.importedCount).toBe(2);
    expect(res.skippedCount).toBe(2);
    expect(res.assignedToExamCount).toBe(2);
    expect(res.errors).toHaveLength(2);
    expect(res.errors[0].reason).toContain('EXPO-EXISTS');
    expect(res.errors[1].reason).toContain('Student name is required');
    expect(tx.student.createManyAndReturn).toHaveBeenCalledTimes(1);
    expect(tx.studentExam.createMany).toHaveBeenCalledWith({
      data: expect.arrayContaining([
        expect.objectContaining({ examId: 'exam-1', paperSetId: 'set-a' }),
        expect.objectContaining({ examId: 'exam-1', paperSetId: 'set-b' }),
      ]),
      skipDuplicates: true,
    });
    expect(notificationsMock.emit).toHaveBeenCalledTimes(1);
    expect(notificationsMock.emit).toHaveBeenCalledWith(
      expect.objectContaining({
        eventKey: 'STUDENT_DIRECT_ENROLLED',
        audiences: ['SCHOOL_ADMIN'],
      })
    );
  });
});
