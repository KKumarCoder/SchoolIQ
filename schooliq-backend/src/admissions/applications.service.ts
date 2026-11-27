import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { ApplicationStatus, Prisma } from '@prisma/client';

@Injectable()
export class ApplicationsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(tenantId: string, query: {
    status?: string;
    applyingForClass?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
    const skip = (page - 1) * limit;

    const where: Prisma.AdmissionApplicationWhereInput = {
      tenantId,
    };

    if (query.status && query.status !== 'all') {
      where.status = query.status.toUpperCase() as ApplicationStatus;
    }

    if (query.applyingForClass && query.applyingForClass !== 'all') {
      where.applyingForClass = query.applyingForClass;
    }

    if (query.search && query.search.trim()) {
      const q = query.search.trim();
      where.OR = [
        { studentFirstName: { contains: q, mode: 'insensitive' } },
        { studentLastName: { contains: q, mode: 'insensitive' } },
        { applicationNumber: { contains: q, mode: 'insensitive' } },
        { fatherName: { contains: q, mode: 'insensitive' } },
        { fatherMobile: { contains: q } },
      ];
    }

    const [total, items] = await Promise.all([
      this.prisma.admissionApplication.count({ where }),
      this.prisma.admissionApplication.findMany({
        where,
        skip,
        take: limit,
        orderBy: { submissionDate: 'desc' },
        include: {
          enquiry: {
            select: {
              id: true,
              enquiryNumber: true,
              source: true,
            },
          },
        },
      }),
    ]);

    return {
      success: true,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      items,
    };
  }

  async findById(tenantId: string, id: string) {
    const application = await this.prisma.admissionApplication.findFirst({
      where: { id, tenantId },
      include: {
        enquiry: true,
      },
    });

    if (!application) {
      throw new NotFoundException(`Application with ID "${id}" not found.`);
    }

    return {
      success: true,
      application,
    };
  }

  async create(tenantId: string, data: any) {
    const {
      enquiryId,
      academicSessionId,
      studentFirstName,
      studentLastName,
      dateOfBirth,
      gender,
      bloodGroup,
      nationality = 'Indian',
      applyingForClass,
      previousSchool,
      previousGradePercentage,
      fatherName,
      fatherMobile,
      fatherEmail,
      fatherOccupation,
      motherName,
      motherMobile,
      motherEmail,
      motherOccupation,
      residentialAddress,
      city = 'New Delhi',
      state = 'Delhi',
      postalCode = '110001',
      documents,
    } = data;

    if (!studentFirstName || !studentLastName || !dateOfBirth || !gender || !applyingForClass || !fatherName || !fatherMobile || !residentialAddress) {
      throw new BadRequestException('Required personal and parental fields are missing.');
    }

    // Auto-generate application number
    const count = await this.prisma.admissionApplication.count({ where: { tenantId } });
    const currentYear = new Date().getFullYear();
    const sequence = String(count + 1).padStart(4, '0');
    const applicationNumber = `APP-${currentYear}-${sequence}`;

    const application = await this.prisma.admissionApplication.create({
      data: {
        tenantId,
        applicationNumber,
        enquiryId: enquiryId || null,
        academicSessionId: academicSessionId || null,
        studentFirstName: studentFirstName.trim(),
        studentLastName: studentLastName.trim(),
        dateOfBirth: new Date(dateOfBirth),
        gender,
        bloodGroup: bloodGroup || null,
        nationality,
        applyingForClass: applyingForClass.trim(),
        previousSchool: previousSchool?.trim() || null,
        previousGradePercentage: previousGradePercentage ? Number(previousGradePercentage) : null,
        fatherName: fatherName.trim(),
        fatherMobile: fatherMobile.trim(),
        fatherEmail: fatherEmail?.trim() || null,
        fatherOccupation: fatherOccupation?.trim() || null,
        motherName: motherName?.trim() || 'Mother',
        motherMobile: motherMobile?.trim() || null,
        motherEmail: motherEmail?.trim() || null,
        motherOccupation: motherOccupation?.trim() || null,
        residentialAddress: residentialAddress.trim(),
        city: city.trim(),
        state: state.trim(),
        postalCode: postalCode.trim(),
        documents: documents || [],
        status: ApplicationStatus.SUBMITTED,
      },
    });

    // If linked to an enquiry, update enquiry's pipeline stage to APP_SUBMITTED
    if (enquiryId) {
      await this.prisma.enquiry.updateMany({
        where: { id: enquiryId, tenantId },
        data: {
          pipelineStage: 'APP_SUBMITTED',
          status: 'APPLICATION_SUBMITTED',
        },
      });
    }

    return {
      success: true,
      message: `Admission Application ${applicationNumber} submitted successfully.`,
      application,
    };
  }

  async updateStatus(tenantId: string, id: string, status: string, reviewNotes?: string, reviewedBy?: string) {
    const cleanStatus = status.toUpperCase() as ApplicationStatus;
    if (!Object.values(ApplicationStatus).includes(cleanStatus)) {
      throw new BadRequestException(`Invalid application status "${status}".`);
    }

    const existing = await this.prisma.admissionApplication.findFirst({
      where: { id, tenantId },
    });

    if (!existing) {
      throw new NotFoundException(`Application with ID "${id}" not found.`);
    }

    const updated = await this.prisma.admissionApplication.update({
      where: { id },
      data: {
        status: cleanStatus,
        reviewNotes: reviewNotes || existing.reviewNotes,
        reviewedBy: reviewedBy || existing.reviewedBy,
      },
    });

    // Synchronize enquiry pipeline stage if linked
    if (existing.enquiryId) {
      let enquiryStage: any = null;
      if (cleanStatus === ApplicationStatus.APPROVED) enquiryStage = 'APPROVED';
      else if (cleanStatus === ApplicationStatus.ENROLLED) enquiryStage = 'ADMITTED';
      else if (cleanStatus === ApplicationStatus.REJECTED) enquiryStage = 'REJECTED';

      if (enquiryStage) {
        await this.prisma.enquiry.update({
          where: { id: existing.enquiryId },
          data: { pipelineStage: enquiryStage },
        });
      }
    }

    return {
      success: true,
      message: `Application ${existing.applicationNumber} updated to ${cleanStatus}.`,
      application: updated,
    };
  }
}

