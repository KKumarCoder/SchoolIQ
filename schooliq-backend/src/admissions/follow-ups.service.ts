import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { FollowUpType, FollowUpStatus } from '@prisma/client';

@Injectable()
export class FollowUpsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(tenantId: string, status?: string) {
    const db = await this.prisma.forTenant(tenantId);
    const where: any = { tenantId };
    if (status && status !== 'all') {
      where.status = status.toUpperCase() as FollowUpStatus;
    }

    const followUps = await db.enquiryFollowUp.findMany({
      where,
      orderBy: { scheduledAt: 'asc' },
      include: {
        enquiry: {
          select: {
            id: true,
            enquiryNumber: true,
            studentName: true,
            parentName: true,
            mobileNumber: true,
            interestedClass: true,
            status: true,
          },
        },
      },
    });

    return {
      success: true,
      count: followUps.length,
      followUps,
    };
  }

  async findByEnquiry(tenantId: string, enquiryId: string) {
    const db = await this.prisma.forTenant(tenantId);
    const followUps = await db.enquiryFollowUp.findMany({
      where: { tenantId, enquiryId },
      orderBy: { scheduledAt: 'desc' },
    });

    return {
      success: true,
      followUps,
    };
  }

  async create(tenantId: string, enquiryId: string, data: any) {
    const db = await this.prisma.forTenant(tenantId);
    const { scheduledAt, type = 'PHONE_CALL', conductedBy, outcomeNotes, nextFollowUpDate } = data;

    if (!scheduledAt) {
      throw new BadRequestException('scheduledAt date/time is required.');
    }

    const enquiry = await db.enquiry.findFirst({
      where: { id: enquiryId, tenantId },
    });

    if (!enquiry) {
      throw new NotFoundException(`Enquiry with ID "${enquiryId}" not found.`);
    }

    const validDuration = new Date(scheduledAt);
    if (isNaN(validDuration.getTime())) {
      throw new BadRequestException('Invalid scheduledAt date format.');
    }

    const followUp = await db.enquiryFollowUp.create({
      data: {
        tenantId,
        enquiryId,
        scheduledAt: validDuration,
        type: (type.toUpperCase() as FollowUpType) || FollowUpType.PHONE_CALL,
        status: FollowUpStatus.SCHEDULED,
        conductedBy: conductedBy || enquiry.assignedCounsellorName || null,
        outcomeNotes: outcomeNotes || null,
        nextFollowUpDate: nextFollowUpDate ? new Date(nextFollowUpDate) : null,
      },
    });

    // Update enquiry status to FOLLOW_UP_SCHEDULED if not already further along
    if (enquiry.status === 'NEW' || enquiry.status === 'CONTACTED') {
      await db.enquiry.update({
        where: { id: enquiryId },
        data: { status: 'FOLLOW_UP_SCHEDULED' },
      });
    }

    return {
      success: true,
      message: 'Follow-up interaction scheduled successfully.',
      followUp,
    };
  }

  async update(tenantId: string, id: string, data: any) {
    const db = await this.prisma.forTenant(tenantId);
    const followUp = await db.enquiryFollowUp.findFirst({
      where: { id, tenantId },
    });

    if (!followUp) {
      throw new NotFoundException(`Follow-up with ID "${id}" not found.`);
    }

    const updateData: any = {};
    if (data.status) updateData.status = data.status.toUpperCase() as FollowUpStatus;
    if (data.outcomeNotes) updateData.outcomeNotes = data.outcomeNotes;
    if (data.completedAt) updateData.completedAt = new Date(data.completedAt);
    if (data.scheduledAt) updateData.scheduledAt = new Date(data.scheduledAt);
    if (data.nextFollowUpDate) updateData.nextFollowUpDate = new Date(data.nextFollowUpDate);

    if (data.status === 'COMPLETED' && !updateData.completedAt) {
      updateData.completedAt = new Date();
    }

    const updated = await db.enquiryFollowUp.update({
      where: { id },
      data: updateData,
    });

    return {
      success: true,
      message: 'Follow-up updated successfully.',
      followUp: updated,
    };
  }
}

