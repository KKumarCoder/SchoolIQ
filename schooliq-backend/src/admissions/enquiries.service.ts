import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma, EnquiryStatus, PipelineStage, EnquirySource, EnquiryPriority } from '@prisma/client';

@Injectable()
export class EnquiriesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(tenantId: string, query: {
    search?: string;
    status?: string;
    pipelineStage?: string;
    interestedClass?: string;
    source?: string;
    page?: number;
    limit?: number;
  }) {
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
      this.prisma.enquiry.count({ where }),
      this.prisma.enquiry.findMany({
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
    const enquiry = await this.prisma.enquiry.findFirst({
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
    const {
      studentName,
      parentName,
      mobileNumber,
      email,
      interestedClass,
      dateOfBirth,
      gender,
      relationship = 'Father',
      source = 'WEBSITE',
      priority = 'MEDIUM',
      notes,
      assignedCounsellorId,
      assignedCounsellorName,
      address,
      city,
      state,
      postalCode,
    } = data;

    if (!studentName || !parentName || !mobileNumber || !interestedClass) {
      throw new BadRequestException('Student Name, Parent Name, Mobile Number, and Interested Class are required.');
    }

    // Auto-generate sequential enquiry number for this tenant
    const count = await this.prisma.enquiry.count({ where: { tenantId } });
    const currentYear = new Date().getFullYear();
    const sequence = String(count + 1).padStart(4, '0');
    const enquiryNumber = `ENQ-${currentYear}-${sequence}`;

    const validSource = Object.values(EnquirySource).includes(source?.toUpperCase() as EnquirySource)
      ? (source.toUpperCase() as EnquirySource)
      : EnquirySource.WEBSITE;

    const validPriority = Object.values(EnquiryPriority).includes(priority?.toUpperCase() as EnquiryPriority)
      ? (priority.toUpperCase() as EnquiryPriority)
      : EnquiryPriority.MEDIUM;

    const enquiry = await this.prisma.enquiry.create({
      data: {
        tenantId,
        enquiryNumber,
        studentName: studentName.trim(),
        parentName: parentName.trim(),
        relationship,
        mobileNumber: mobileNumber.trim(),
        email: email?.trim() || null,
        interestedClass: interestedClass.trim(),
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
        gender: gender || null,
        source: validSource,
        status: EnquiryStatus.NEW,
        pipelineStage: PipelineStage.NEW_ENQUIRY,
        priority: validPriority,
        notes: notes?.trim() || null,
        assignedCounsellorId: assignedCounsellorId || null,
        assignedCounsellorName: assignedCounsellorName || null,
        address: address?.trim() || null,
        city: city?.trim() || 'New Delhi',
        state: state?.trim() || 'Delhi',
        postalCode: postalCode?.trim() || '110001',
      },
    });

    return {
      success: true,
      message: `Enquiry ${enquiryNumber} registered successfully.`,
      enquiry,
    };
  }

  async update(tenantId: string, id: string, data: any) {
    const existing = await this.prisma.enquiry.findFirst({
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
    if (data.notes !== undefined) updateData.notes = data.notes?.trim() || null;
    if (data.status) updateData.status = data.status.toUpperCase() as EnquiryStatus;
    if (data.pipelineStage) updateData.pipelineStage = data.pipelineStage.toUpperCase() as PipelineStage;
    if (data.priority) updateData.priority = data.priority.toUpperCase() as EnquiryPriority;
    if (data.assignedCounsellorId !== undefined) updateData.assignedCounsellorId = data.assignedCounsellorId;
    if (data.assignedCounsellorName !== undefined) updateData.assignedCounsellorName = data.assignedCounsellorName;

    const updated = await this.prisma.enquiry.update({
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
    const cleanStage = stage.toUpperCase() as PipelineStage;
    if (!Object.values(PipelineStage).includes(cleanStage)) {
      throw new BadRequestException(`Invalid pipeline stage "${stage}".`);
    }

    const existing = await this.prisma.enquiry.findFirst({
      where: { id, tenantId },
    });

    if (!existing) {
      throw new NotFoundException(`Enquiry with ID "${id}" not found.`);
    }

    const updated = await this.prisma.enquiry.update({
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
    const enquiries = await this.prisma.enquiry.findMany({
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
    const existing = await this.prisma.enquiry.findFirst({
      where: { id, tenantId },
    });

    if (!existing) {
      throw new NotFoundException(`Enquiry with ID "${id}" not found.`);
    }

    await this.prisma.enquiry.delete({ where: { id } });

    return {
      success: true,
      message: `Enquiry ${existing.enquiryNumber} deleted successfully.`,
    };
  }
}

