import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import { ApplicationStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  buildStudentQrTokenHash,
  generateCollisionFreeAdmissionNo,
  resolveOrCreateBranchAndSession,
  resolveOrCreateClassAndSection,
  sanitizeMediaUrl,
  splitFullName,
} from './student-enrollment.helper.js';
import { EmailNotificationService } from '../notifications/email-notification.service.js';
import {
  executeStudentBulkImport,
  type BulkImportStudentRowInput,
  type BulkImportStudentsDto,
} from './student-bulk-import.helper.js';

export type { BulkImportStudentRowInput, BulkImportStudentsDto };

@Injectable()
export class SchoolStudentsService {
  constructor(
    private readonly prisma: PrismaService,
    @Optional() private readonly notifications?: EmailNotificationService
  ) { }

  async getRegistrationMeta(tenantId: string) {
    const [tenant, branches, sessions, classes, students] = await Promise.all([
      this.prisma.tenant.findUnique({
        where: { id: tenantId },
        select: {
          id: true,
          name: true,
          schoolCode: true,
          affiliationBoard: true,
          city: true,
          state: true,
        },
      }),
      this.prisma.branch.findMany({
        where: { tenantId },
        orderBy: [{ isMain: 'desc' }, { name: 'asc' }],
        select: { id: true, name: true, code: true, isMain: true },
      }),
      this.prisma.academicSession.findMany({
        where: { tenantId },
        orderBy: [{ isCurrent: 'desc' }, { startDate: 'desc' }],
        select: { id: true, name: true, isCurrent: true },
      }),
      this.prisma.class.findMany({
        where: { tenantId },
        orderBy: [{ numericGrade: 'asc' }, { name: 'asc' }],
        include: {
          sections: {
            select: { name: true },
          },
        },
      }),
      this.prisma.student.findMany({
        where: { tenantId, recordType: 'REGULAR' },
        orderBy: { createdAt: 'desc' },
        select: {
          admissionNo: true,
          houseName: true,
          board: true,
          extendedProfile: true,
        },
      }),
    ]);

    if (!tenant) {
      throw new NotFoundException('School tenant not found.');
    }

    const activeSession = sessions.find((s) => s.isCurrent) || sessions[0];
    const year = new Date().getUTCFullYear();
    const defaultSessionName = activeSession?.name || `${year}-${year + 1}`;
    const lastAdmissionNo = students[0]?.admissionNo || null;

    // Derive distinct custom suggestions strictly from this tenant's own existing records
    const classNames = Array.from(new Set(classes.map((c) => c.name).filter(Boolean)));
    const sectionNames = Array.from(
      new Set(classes.flatMap((c) => c.sections.map((s) => s.name)).filter(Boolean))
    );
    const houses = Array.from(
      new Set(students.map((s) => s.houseName?.trim()).filter((v): v is string => Boolean(v)))
    );
    const transportAreas = Array.from(
      new Set(
        students
          .map((s) => {
            const ext = s.extendedProfile as Record<string, any> | null;
            return typeof ext?.transport?.area === 'string' ? ext.transport.area.trim() : '';
          })
          .filter(Boolean)
      )
    );
    const transportRoutes = Array.from(
      new Set(
        students
          .map((s) => {
            const ext = s.extendedProfile as Record<string, any> | null;
            return typeof ext?.transport?.route === 'string' ? ext.transport.route.trim() : '';
          })
          .filter(Boolean)
      )
    );

    const existingSet = new Set(students.map((s) => s.admissionNo));
    let seq = students.length + 1;
    let nextSuggestedAdmissionNo = `ADM-${year}-${String(seq).padStart(4, '0')}`;
    while (existingSet.has(nextSuggestedAdmissionNo)) {
      seq += 1;
      nextSuggestedAdmissionNo = `ADM-${year}-${String(seq).padStart(4, '0')}`;
    }

    return {
      success: true,
      school: {
        id: tenant.id,
        name: tenant.name,
        schoolCode: tenant.schoolCode,
        board: tenant.affiliationBoard,
        city: tenant.city,
        state: tenant.state,
      },
      branches,
      academicSessions: sessions,
      activeSessionName: defaultSessionName,
      totalStudents: students.length,
      lastAdmissionNo,
      nextSuggestedAdmissionNo,
      suggestions: {
        classes: classNames,
        sections: sectionNames,
        houses,
        transportAreas,
        transportRoutes,
      },
    };
  }

  async directAdmission(tenantId: string, body: any, actorName: string) {
    const studentName = (body?.studentName || body?.name || '').trim();
    const fatherName = (body?.fatherName || body?.fName || '').trim();
    const guardianMobile = (body?.guardianMobile || body?.guardianMob || '').trim();
    const className = (body?.className || body?.classCourse || '').trim();
    const sectionName = (body?.sectionName || body?.section || 'A').trim() || 'A';

    if (!studentName) {
      throw new BadRequestException('Student full name is required.');
    }
    if (!fatherName) {
      throw new BadRequestException("Father's / Guardian name is required.");
    }
    if (!guardianMobile) {
      throw new BadRequestException('Guardian primary mobile number is required.');
    }
    if (!className) {
      throw new BadRequestException('Class / Course name is required.');
    }

    const dobInput = (body?.dateOfBirth || body?.dob || '').trim();
    const parsedDob = dobInput ? new Date(dobInput) : new Date('2018-01-01');
    if (Number.isNaN(parsedDob.getTime())) {
      throw new BadRequestException('Invalid date of birth format.');
    }

    const { firstName, lastName } = splitFullName(studentName);
    const preferredAdmNo = (body?.admissionNo || '').trim();
    const enquiryIdInput = (body?.enquiryId || '').trim() || null;

    const enrolled = await this.prisma.$transaction(
      async (tx) => {
        if (preferredAdmNo) {
          const duplicate = await tx.student.findUnique({
            where: {
              tenantId_admissionNo: {
                tenantId,
                admissionNo: preferredAdmNo,
              },
            },
            select: { id: true },
          });
          if (duplicate) {
            throw new ConflictException(
              `Admission number "${preferredAdmNo}" is already assigned to another student in this school.`
            );
          }
        }

        let existingEnquiry: {
          id: string;
          application: { id: string; studentPhotoUrl: string | null } | null;
        } | null = null;
        if (enquiryIdInput) {
          existingEnquiry = await tx.enquiry.findFirst({
            where: { id: enquiryIdInput, tenantId },
            select: {
              id: true,
              application: {
                select: { id: true, studentPhotoUrl: true },
              },
            },
          });

          if (!existingEnquiry) {
            throw new NotFoundException(
              `Enquiry "${enquiryIdInput}" does not belong to this school.`
            );
          }
        }

        const { branch, session } = await resolveOrCreateBranchAndSession(tx, tenantId, {
          branchName: body?.branchName || body?.schoolCollege,
          academicSessionId: body?.academicSessionId,
          sessionName: body?.sessionName || body?.session,
        });

        const { classRow, sectionRow } = await resolveOrCreateClassAndSection(
          tx,
          tenantId,
          branch.id,
          session.id,
          className,
          sectionName,
          body?.stream || null
        );

        const admissionNo = await generateCollisionFreeAdmissionNo(tx, tenantId, preferredAdmNo);
        const qrTokenHash = buildStudentQrTokenHash(tenantId, admissionNo);
        const cleanPhotoUrl = sanitizeMediaUrl(body?.photoUrl || body?.studentPhotoUrl);

        let admissionDateParsed: Date | null = null;
        if (body?.regDate || body?.admissionDate) {
          const d = new Date(body.regDate || body.admissionDate);
          if (!Number.isNaN(d.getTime())) {
            admissionDateParsed = d;
          }
        }

        const transportOpted = Boolean(body?.isTransportRequired ?? body?.transportOpted);
        const extendedProfile: Record<string, any> = {
          registrationType: body?.registrationType || 'Direct Admission',
          enquiryType: body?.enquiryType || 'Walk-in',
          birthPlace: body?.birthPlace || '',
          isCwsn: Boolean(body?.isCwsn),
          cwsnDisabilityType: body?.cwsnDisabilityType || 'None',
          isMigration: Boolean(body?.isMigration),
          isLateralEntry: Boolean(body?.isLateralEntry),
          isProvisional: Boolean(body?.isProvisional),
          transport: transportOpted
            ? {
              area: (body?.transportArea || '').trim(),
              route: (body?.transportRoute || '').trim(),
              busNo: (body?.busNo || '').trim(),
              busStop: (body?.busStop || '').trim(),
              chargePerMonth: (body?.chargePerMonth || '').trim(),
              months: body?.transportMonths || {},
            }
            : null,
          presentAddress: body?.presentAddress || null,
          permanentAddress: body?.permanentAddress || null,
          parentDetails: body?.parentDetails || null,
          previousAcademic: body?.previousAcademic || null,
          medical: body?.medical || null,
          siblingIds: Array.isArray(body?.siblingIds) ? body.siblingIds : [],
          documents: Array.isArray(body?.documents) ? body.documents : [],
          referredBy: body?.referredBy || null,
        };

        const student = await tx.student.create({
          data: {
            tenantId,
            sectionId: sectionRow.id,
            admissionNo,
            rollNo: body?.rollNo?.trim() || null,
            firstName,
            lastName,
            gender: (body?.gender || 'MALE').trim().toUpperCase(),
            dateOfBirth: parsedDob,
            bloodGroup: body?.bloodGroup?.trim() || null,
            photoUrl: cleanPhotoUrl,
            admissionDate: admissionDateParsed || new Date(),
            category: body?.category?.trim() || null,
            religion: body?.religion?.trim() || null,
            caste: body?.caste?.trim() || null,
            nationality: body?.nationality?.trim() || 'Indian',
            aadhaarNo: body?.aadhaarNo?.trim() || null,
            apaarId: body?.apaarId?.trim() || null,
            penNo: body?.penNo?.trim() || null,
            srnNo: body?.srnNo?.trim() || null,
            familyId: body?.familyId?.trim() || null,
            houseName: body?.house?.trim() || body?.houseName?.trim() || null,
            houseRole: body?.houseRole?.trim() || null,
            board: body?.board?.trim() || null,
            stream: body?.stream?.trim() || null,
            optionalSubject: body?.optionalSubject?.trim() || null,
            secondLanguage: body?.secondLanguage?.trim() || null,
            thirdLanguage: body?.thirdLanguage?.trim() || null,
            transportOpted,
            extendedProfile: extendedProfile as Prisma.InputJsonValue,
            qrTokenHash,
            status: 'ACTIVE',
          },
        });

        await tx.guardian.create({
          data: {
            tenantId,
            studentId: student.id,
            relation: 'FATHER',
            fullName: fatherName,
            phone: guardianMobile,
            email: body?.email?.trim() || body?.fatherEmail?.trim() || null,
            isPrimary: true,
            whatsappAlert: true,
          },
        });

        const motherName = (body?.motherName || body?.mName || '').trim();
        const motherPhone = (body?.motherMobile || '').trim() || guardianMobile;
        if (motherName) {
          await tx.guardian.create({
            data: {
              tenantId,
              studentId: student.id,
              relation: 'MOTHER',
              fullName: motherName,
              phone: motherPhone,
              email: body?.motherEmail?.trim() || null,
              isPrimary: false,
              whatsappAlert: true,
            },
          });
        }

        // If converting an existing Admissions CRM Enquiry, keep CRM state in sync
        if (existingEnquiry) {
          if (existingEnquiry.application) {
            await tx.admissionApplication.update({
              where: { id: existingEnquiry.application.id },
              data: {
                status: ApplicationStatus.ENROLLED,
                enrolledStudentId: student.id,
                enrolledAt: new Date(),
                assignedSectionName: sectionRow.name,
                studentPhotoUrl: cleanPhotoUrl || existingEnquiry.application.studentPhotoUrl,
                reviewedBy: actorName,
              },
            });
          } else {
            const appCount = await tx.admissionApplication.count({ where: { tenantId } });
            const yr = new Date().getUTCFullYear();
            const appNum = `APP-${yr}-${String(appCount + 1).padStart(4, '0')}`;
            await tx.admissionApplication.create({
              data: {
                tenantId,
                applicationNumber: appNum,
                enquiryId: existingEnquiry.id,
                academicSessionId: session.id,
                studentFirstName: firstName,
                studentLastName: lastName,
                dateOfBirth: parsedDob,
                gender: (body?.gender || 'Male').trim(),
                bloodGroup: body?.bloodGroup?.trim() || null,
                nationality: body?.nationality?.trim() || 'Indian',
                applyingForClass: classRow.name,
                previousSchool: body?.previousAcademic?.previousSchool || null,
                previousClass: body?.previousAcademic?.previousClass || null,
                category: body?.category?.trim() || 'General',
                studentPhotoUrl: cleanPhotoUrl,
                fatherName,
                fatherMobile: guardianMobile,
                fatherEmail: body?.email?.trim() || null,
                fatherOccupation: body?.parentDetails?.fatherOccupation || null,
                motherName: motherName || 'Not Specified',
                motherMobile: body?.motherMobile?.trim() || null,
                residentialAddress: body?.presentAddress?.address || 'On File',
                city: body?.presentAddress?.city || '-',
                state: body?.presentAddress?.state || '-',
                postalCode: body?.presentAddress?.pinCode || '-',
                documents: (extendedProfile.documents || []) as Prisma.InputJsonValue,
                status: ApplicationStatus.ENROLLED,
                reviewedBy: actorName,
                assignedSectionName: sectionRow.name,
                enrolledStudentId: student.id,
                enrolledAt: new Date(),
              },
            });
          }

          await tx.enquiry.update({
            where: { id: existingEnquiry.id },
            data: {
              pipelineStage: 'ADMITTED',
              status: 'ADMITTED',
            },
          });
        }

        await tx.auditLog.create({
          data: {
            tenantId,
            action: 'STUDENT_DIRECT_ENROLLED',
            resource: 'Student',
            details: {
              studentId: student.id,
              admissionNo,
              class: classRow.name,
              section: sectionRow.name,
              house: student.houseName,
              transportOpted,
              convertedFromEnquiryId: enquiryIdInput,
              photoUrlUploaded: Boolean(cleanPhotoUrl),
              enrolledBy: actorName,
            },
          },
        });

        return {
          success: true,
          message: `${firstName} ${lastName} admitted cleanly into ${classRow.name} - ${sectionRow.name} (${admissionNo}).`,
          student: {
            ...student,
            name: `${firstName} ${lastName}`.trim(),
            className: classRow.name,
            sectionName: sectionRow.name,
            sessionName: session.name,
            qrTokenIssued: true,
          },
        };
      },
      { maxWait: 10000, timeout: 30000 }
    );

    const guardianEmail = String(
      body?.email || body?.fatherEmail || body?.guardianEmail || body?.motherEmail || ''
    ).trim();

    void this.notifications?.emit({
      eventKey: 'STUDENT_DIRECT_ENROLLED',
      tenantId,
      idempotencyKey: `STUDENT_DIRECT:${enrolled.student.id}`,
      title: `New Student Enrolled: ${enrolled.student.name} (${enrolled.student.admissionNo})`,
      summary: `${enrolled.student.name} was directly admitted into ${enrolled.student.className} - Section ${enrolled.student.sectionName}.`,
      actorName,
      audiences: guardianEmail
        ? ['SCHOOL_ADMIN', 'STUDENT_PARENT']
        : ['SCHOOL_ADMIN'],
      extraRecipients: guardianEmail
        ? [
            {
              audience: 'STUDENT_PARENT',
              email: guardianEmail,
              name: fatherName || 'Parent / Guardian',
              roleLabel: 'GUARDIAN',
            },
          ]
        : [],
      details: [
        { label: 'Admission No.', value: enrolled.student.admissionNo },
        {
          label: 'Class & Section',
          value: `${enrolled.student.className} - ${enrolled.student.sectionName}`,
        },
        { label: 'Academic Session', value: enrolled.student.sessionName },
      ],
      ctaLabel: 'View Student Directory',
      ctaPath: '/academics/students',
    });

    return enrolled;
  }

  /**
   * Bulk imports enrolled school students (strictly recordType = REGULAR)
   * scoped to the calling school tenant. Never mixes in Expo / external exam candidates.
   */
  async bulkImport(tenantId: string, body: BulkImportStudentsDto, actorName: string) {
    return executeStudentBulkImport(
      this.prisma,
      this.notifications,
      tenantId,
      {
        ...body,
        recordType: 'REGULAR',
      },
      actorName
    );
  }

  async listByTenant(
    tenantId: string,
    query: { search?: string; className?: string; status?: string }
  ) {
    const where: any = { tenantId, recordType: 'REGULAR' };

    if (query.status && query.status !== 'all') {
      where.status = query.status.toUpperCase();
    }

    if (query.className && query.className !== 'all') {
      where.section = {
        class: {
          name: query.className,
        },
      };
    }

    if (query.search && query.search.trim()) {
      const q = query.search.trim();
      where.OR = [
        { firstName: { contains: q, mode: 'insensitive' } },
        { lastName: { contains: q, mode: 'insensitive' } },
        { admissionNo: { contains: q, mode: 'insensitive' } },
        { guardians: { some: { fullName: { contains: q, mode: 'insensitive' } } } },
        { guardians: { some: { phone: { contains: q } } } },
      ];
    }

    const students = await this.prisma.student.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        section: {
          include: {
            class: {
              select: { name: true, numericGrade: true },
            },
          },
        },
        guardians: {
          orderBy: { isPrimary: 'desc' },
        },
        application: {
          select: {
            id: true,
            applicationNumber: true,
            residentialAddress: true,
            city: true,
            state: true,
            postalCode: true,
            category: true,
          },
        },
      },
    });

    return {
      success: true,
      count: students.length,
      students: students.map((s) => {
        const primaryGuardian =
          s.guardians.find((g) => g.isPrimary) || s.guardians[0];
        return {
          id: s.id,
          admissionNo: s.admissionNo,
          rollNo: s.rollNo,
          firstName: s.firstName,
          lastName: s.lastName,
          name: `${s.firstName} ${s.lastName}`.trim(),
          gender: s.gender,
          dateOfBirth: s.dateOfBirth.toISOString().split('T')[0],
          bloodGroup: s.bloodGroup,
          photoUrl: s.photoUrl,
          qrTokenIssued: !s.qrTokenRevoked && Boolean(s.qrTokenHash),
          status: s.status,
          className: s.section?.class?.name || '',
          sectionName: s.section?.name || '',
          guardianName: primaryGuardian?.fullName || '',
          guardianPhone: primaryGuardian?.phone || '',
          guardianEmail: primaryGuardian?.email || '',
          guardians: s.guardians,
          applicationNumber: s.application?.applicationNumber || null,
          residentialAddress: s.application?.residentialAddress || '',
          city: s.application?.city || '',
          createdAt: s.createdAt.toISOString(),
        };
      }),
    };
  }

  async findById(tenantId: string, id: string) {
    const student = await this.prisma.student.findFirst({
      where: { id, tenantId },
      include: {
        section: { include: { class: true } },
        guardians: { orderBy: { isPrimary: 'desc' } },
        application: true,
      },
    });

    if (!student) {
      throw new NotFoundException(`Student "${id}" not found for this school.`);
    }

    return {
      success: true,
      student,
    };
  }
}

