import { Injectable, NotFoundException, BadRequestException, Optional } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma, EnquiryStatus, PipelineStage, EnquirySource, EnquiryPriority } from '@prisma/client';
import { EmailNotificationService } from '../notifications/email-notification.service.js';

@Injectable()
export class EnquiriesService {
  constructor(
    private readonly prisma: PrismaService,
    @Optional() private readonly notifications?: EmailNotificationService
  ) {}

  async findAll(tenantId: string, query: {
    search?: string;
    status?: string;
    pipelineStage?: string;
    interestedClass?: string;
    source?: string;
    page?: number;
    limit?: number;
  }) {
    const db = await this.prisma.forTenant(tenantId);
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
    const skip = (page - 1) * limit;

    const where: Prisma.EnquiryWhereInput = {
      tenantId,
    };

    if (query.status && query.status !== 'all') {
      where.status = query.status.toUpperCase() as EnquiryStatus;
    }

    if (query.pipelineStage && query.pipelineStage !== 'all') {
      where.pipelineStage = query.pipelineStage.toUpperCase() as PipelineStage;
    }

    if (query.interestedClass && query.interestedClass !== 'all') {
      where.interestedClass = query.interestedClass;
    }

    if (query.source && query.source !== 'all') {
      where.source = query.source.toUpperCase() as EnquirySource;
    }

    if (query.search && query.search.trim()) {
      const q = query.search.trim();
      where.OR = [
        { studentName: { contains: q, mode: 'insensitive' } },
        { parentName: { contains: q, mode: 'insensitive' } },
        { enquiryNumber: { contains: q, mode: 'insensitive' } },
        { mobileNumber: { contains: q } },
        { email: { contains: q, mode: 'insensitive' } },
      ];
    }

    const [total, items] = await Promise.all([
      db.enquiry.count({ where }),
      db.enquiry.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          followUps: {
            orderBy: { scheduledAt: 'desc' },
            take: 1,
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
    const db = await this.prisma.forTenant(tenantId);
    const enquiry = await db.enquiry.findFirst({
      where: { id, tenantId },
      include: {
        followUps: {
          orderBy: { scheduledAt: 'desc' },
        },
        application: true,
      },
    });

    if (!enquiry) {
      throw new NotFoundException(`Enquiry with ID "${id}" not found.`);
    }

    return {
      success: true,
      enquiry,
    };
  }

  async create(tenantId: string, data: any) {
    const db = await this.prisma.forTenant(tenantId);
    const {
      studentName,
      parentName,
      mobileNumber,
      email,
      interestedClass,
      previousSchool,
      dateOfBirth,
      gender,
      relationship = 'Father',
      source = 'WEBSITE',
      priority = 'MEDIUM',
      notes,
      assignedCounsellorId,
      assignedCounsellorName,
      assignedCounsellor,
      address,
      city,
      state,
      postalCode,
    } = data;

    if (!studentName || !parentName || !mobileNumber || !interestedClass) {
      throw new BadRequestException('Student Name, Parent Name, Mobile Number, and Interested Class are required.');
    }

    // Auto-generate sequential enquiry number for this tenant (MAX-safe under deletions)
    const count = await db.enquiry.count({ where: { tenantId } });
    const currentYear = new Date().getFullYear();
    const sequence = String(count + 1).padStart(4, '0');
    const enquiryNumber = `ENQ-${currentYear}-${sequence}`;

    const cleanSourceKey = String(source || 'WEBSITE')
      .trim()
      .toUpperCase()
      .replace(/[\s-]+/g, '_');
    const sourceAliasMap: Record<string, EnquirySource> = {
      CAMPUS_WALK_IN: EnquirySource.WALK_IN,
      PARENT_REFERRAL: EnquirySource.REFERRAL,
      PHONE_ENQUIRY: EnquirySource.PHONE_CALL,
      GOOGLE_ADS: EnquirySource.CAMPAIGN,
    };
    const validSource = sourceAliasMap[cleanSourceKey]
      ? sourceAliasMap[cleanSourceKey]
      : Object.values(EnquirySource).includes(cleanSourceKey as EnquirySource)
        ? (cleanSourceKey as EnquirySource)
        : EnquirySource.WEBSITE;

    const validPriority = Object.values(EnquiryPriority).includes(priority?.toUpperCase() as EnquiryPriority)
      ? (priority.toUpperCase() as EnquiryPriority)
      : EnquiryPriority.MEDIUM;

    const resolvedCounsellorName = (assignedCounsellorName || assignedCounsellor || '').trim() || null;

    const enquiry = await db.enquiry.create({
      data: {
        tenantId,
        enquiryNumber,
        studentName: studentName.trim(),
        parentName: parentName.trim(),
        relationship,
        mobileNumber: mobileNumber.trim(),
        email: email?.trim() || null,
        interestedClass: interestedClass.trim(),
        previousSchool: previousSchool?.trim() || null,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
        gender: gender || null,
        source: validSource,
        status: EnquiryStatus.NEW,
        pipelineStage: PipelineStage.NEW_ENQUIRY,
        priority: validPriority,
        notes: notes?.trim() || null,
        assignedCounsellorId: assignedCounsellorId || null,
        assignedCounsellorName: resolvedCounsellorName,
        address: address?.trim() || null,
        city: city?.trim() || null,
        state: state?.trim() || null,
        postalCode: postalCode?.trim() || null,
      },
    });

    try {
      await db.auditLog?.create({
        data: {
          tenantId,
          action: 'ENQUIRY_CREATED',
          resource: 'Enquiry',
          details: {
            enquiryNumber: enquiry.enquiryNumber,
            studentName: enquiry.studentName,
            interestedClass: enquiry.interestedClass,
          },
        },
      });
    } catch {}

    void this.notifications?.emit({
      eventKey: 'ADMISSION_ENQUIRY_CREATED',
      tenantId,
      idempotencyKey: `ENQUIRY_CREATED:${enquiry.id}`,
      title: `New Admission Enquiry (${enquiry.enquiryNumber})`,
      summary: `An admission enquiry for ${enquiry.studentName} (${enquiry.interestedClass}) was submitted by ${enquiry.parentName}.`,
      audiences: ['SCHOOL_ADMIN'],
      details: [
        { label: 'Enquiry Number', value: enquiry.enquiryNumber },
        { label: 'Student Name', value: enquiry.studentName },
        { label: 'Interested Class', value: enquiry.interestedClass },
        { label: 'Parent / Contact', value: `${enquiry.parentName} (${enquiry.mobileNumber})` },
      ],
      ctaLabel: 'Open Enquiries',
      ctaPath: '/admissions/enquiries',
    });

    return {
      success: true,
      message: `Enquiry ${enquiryNumber} registered successfully.`,
      enquiry,
    };
  }

  async update(tenantId: string, id: string, data: any) {
    const db = await this.prisma.forTenant(tenantId);
    const existing = await db.enquiry.findFirst({
      where: { id, tenantId },
    });

    if (!existing) {
      throw new NotFoundException(`Enquiry with ID "${id}" not found.`);
    }

    const updateData: Prisma.EnquiryUpdateInput = {};

    if (data.studentName) updateData.studentName = data.studentName.trim();
    if (data.parentName) updateData.parentName = data.parentName.trim();
    if (data.mobileNumber) updateData.mobileNumber = data.mobileNumber.trim();
    if (data.email !== undefined) updateData.email = data.email?.trim() || null;
    if (data.interestedClass) updateData.interestedClass = data.interestedClass.trim();
    if (data.previousSchool !== undefined) updateData.previousSchool = data.previousSchool?.trim() || null;
    if (data.notes !== undefined) updateData.notes = data.notes?.trim() || null;
    if (data.status) updateData.status = data.status.toUpperCase() as EnquiryStatus;
    if (data.pipelineStage) updateData.pipelineStage = data.pipelineStage.toUpperCase() as PipelineStage;
    if (data.priority) updateData.priority = data.priority.toUpperCase() as EnquiryPriority;
    if (data.assignedCounsellorId !== undefined) updateData.assignedCounsellorId = data.assignedCounsellorId;
    if (data.assignedCounsellorName !== undefined || data.assignedCounsellor !== undefined) {
      updateData.assignedCounsellorName = (data.assignedCounsellorName || data.assignedCounsellor || '').trim() || null;
    }

    const updated = await db.enquiry.update({
      where: { id },
      data: updateData,
    });

    return {
      success: true,
      message: 'Enquiry updated successfully.',
      enquiry: updated,
    };
  }

  async updatePipelineStage(tenantId: string, id: string, stage: string) {
    const db = await this.prisma.forTenant(tenantId);
    const cleanStage = stage.toUpperCase() as PipelineStage;
    if (!Object.values(PipelineStage).includes(cleanStage)) {
      throw new BadRequestException(`Invalid pipeline stage "${stage}".`);
    }

    const existing = await db.enquiry.findFirst({
      where: { id, tenantId },
    });

    if (!existing) {
      throw new NotFoundException(`Enquiry with ID "${id}" not found.`);
    }

    const updated = await db.enquiry.update({
      where: { id },
      data: {
        pipelineStage: cleanStage,
      },
    });

    return {
      success: true,
      message: `Enquiry ${existing.enquiryNumber} moved to ${cleanStage}.`,
      enquiry: updated,
    };
  }

  async getPipeline(tenantId: string) {
    const db = await this.prisma.forTenant(tenantId);
    const enquiries = await db.enquiry.findMany({
      where: { tenantId },
      orderBy: { updatedAt: 'desc' },
      include: {
        followUps: {
          orderBy: { scheduledAt: 'desc' },
          take: 1,
        },
      },
    });

    // Group by stages matching frontend pipeline board
    const stages = Object.values(PipelineStage);
    const board: Record<string, typeof enquiries> = {};
    for (const st of stages) {
      board[st.toLowerCase()] = [];
    }

    for (const enq of enquiries) {
      const st = enq.pipelineStage.toLowerCase();
      if (!board[st]) board[st] = [];
      board[st].push(enq);
    }

    return {
      success: true,
      totalCount: enquiries.length,
      board,
    };
  }

  async delete(tenantId: string, id: string) {
    const db = await this.prisma.forTenant(tenantId);
    const existing = await db.enquiry.findFirst({
      where: { id, tenantId },
    });

    if (!existing) {
      throw new NotFoundException(`Enquiry with ID "${id}" not found.`);
    }

    await db.enquiry.delete({ where: { id } });

    return {
      success: true,
      message: `Enquiry ${existing.enquiryNumber} deleted successfully.`,
    };
  }
}

