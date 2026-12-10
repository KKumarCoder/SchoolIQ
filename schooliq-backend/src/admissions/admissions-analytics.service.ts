import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

const SOURCE_COLOR_MAP: Record<string, string> = {
  WEBSITE: '#2563EB',
  WALK_IN: '#00BFA6',
  REFERRAL: '#8B5CF6',
  PHONE_CALL: '#0EA5E9',
  SOCIAL_MEDIA: '#F59E0B',
  EDUCATION_FAIR: '#EC4899',
  CAMPAIGN: '#10B981',
};

const SOURCE_LABEL_MAP: Record<string, string> = {
  WEBSITE: 'Website',
  WALK_IN: 'Campus Walk-in',
  REFERRAL: 'Parent Referral',
  PHONE_CALL: 'Phone Enquiry',
  SOCIAL_MEDIA: 'Social Media',
  EDUCATION_FAIR: 'Education Fair',
  CAMPAIGN: 'Google Ads / Campaign',
};

@Injectable()
export class AdmissionsAnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview(tenantId: string) {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const sixMonthsAgo = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1)
    );

    const [
      totalEnquiries,
      newEnquiriesWeek,
      applications,
      pendingFollowUps,
      sourceGroups,
      stageGroups,
      recentEnquiries,
      upcomingFollowUps,
      enquiryDates,
    ] = await Promise.all([
      this.prisma.enquiry.count({ where: { tenantId } }),
      this.prisma.enquiry.count({
        where: { tenantId, createdAt: { gte: weekAgo } },
      }),
      this.prisma.admissionApplication.findMany({
        where: { tenantId },
        select: { id: true, status: true, submissionDate: true },
      }),
      this.prisma.enquiryFollowUp.count({
        where: { tenantId, status: 'SCHEDULED' },
      }),
      this.prisma.enquiry.groupBy({
        by: ['source'],
        where: { tenantId },
        _count: { _all: true },
      }),
      this.prisma.enquiry.groupBy({
        by: ['pipelineStage'],
        where: { tenantId },
        _count: { _all: true },
      }),
      this.prisma.enquiry.findMany({
        where: { tenantId },
        take: 6,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          enquiryNumber: true,
          studentName: true,
          parentName: true,
          mobileNumber: true,
          interestedClass: true,
          source: true,
          status: true,
          pipelineStage: true,
          assignedCounsellorName: true,
          createdAt: true,
        },
      }),
      this.prisma.enquiryFollowUp.findMany({
        where: { tenantId, status: { in: ['SCHEDULED', 'RESCHEDULED'] } },
        take: 6,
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
            },
          },
        },
      }),
      this.prisma.enquiry.findMany({
        where: { tenantId, createdAt: { gte: sixMonthsAgo } },
        select: { createdAt: true },
      }),
    ]);

    const applicationsReceived = applications.length;
    const applicationsUnderReview = applications.filter(
      (a) =>
        a.status === 'SUBMITTED' ||
        a.status === 'UNDER_VERIFICATION' ||
        a.status === 'DOCUMENTS_PENDING' ||
        a.status === 'ASSESSMENT_SCHEDULED'
    ).length;
    const approvedApplications = applications.filter(
      (a) => a.status === 'APPROVED'
    ).length;
    const confirmedAdmissions = applications.filter(
      (a) => a.status === 'ENROLLED'
    ).length;

    const conversionRate =
      totalEnquiries > 0
        ? Math.round((confirmedAdmissions / totalEnquiries) * 100)
        : 0;

    // Monthly 6-month trend from real DB timestamps
    const buckets: Array<{ key: string; month: string }> = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
      const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
      const month = d.toLocaleDateString('en-US', {
        month: 'short',
        timeZone: 'UTC',
      });
      buckets.push({ key, month });
    }

    const trends = buckets.map((b) => {
      const enqCount = enquiryDates.filter((e) => {
        const k = `${e.createdAt.getUTCFullYear()}-${String(e.createdAt.getUTCMonth() + 1).padStart(2, '0')}`;
        return k === b.key;
      }).length;
      const appCount = applications.filter((a) => {
        const d = a.submissionDate;
        const k = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
        return k === b.key;
      }).length;
      const enrolledCount = applications.filter((a) => {
        if (a.status !== 'ENROLLED') return false;
        const d = a.submissionDate;
        const k = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
        return k === b.key;
      }).length;
      return {
        month: b.month,
        enquiries: enqCount,
        applications: appCount,
        admissions: enrolledCount,
      };
    });

    const sourceDistribution = sourceGroups.map((g) => ({
      key: g.source,
      name: SOURCE_LABEL_MAP[g.source] || g.source,
      value: g._count._all,
      color: SOURCE_COLOR_MAP[g.source] || '#64748B',
    }));

    const stageCountsMap = new Map(
      stageGroups.map((g) => [g.pipelineStage, g._count._all])
    );

    const applicationStageCounts = [
      {
        stage: 'New Enquiry',
        count: stageCountsMap.get('NEW_ENQUIRY') || 0,
        color: '#2563EB',
      },
      {
        stage: 'Contacted & Follow-Up',
        count:
          (stageCountsMap.get('CONTACTED') || 0) +
          (stageCountsMap.get('FOLLOW_UP') || 0),
        color: '#0EA5E9',
      },
      {
        stage: 'Submitted & Under Review',
        count: applicationsUnderReview,
        color: '#F59E0B',
      },
      {
        stage: 'Approved (Ready to Enroll)',
        count: approvedApplications,
        color: '#00BFA6',
      },
      {
        stage: 'Enrolled to Student SIS',
        count: confirmedAdmissions,
        color: '#10B981',
      },
    ];

    return {
      success: true,
      metrics: {
        totalEnquiries,
        newEnquiries: newEnquiriesWeek,
        applicationsReceived,
        applicationsUnderReview,
        approvedApplications,
        confirmedAdmissions,
        conversionRate,
        pendingFollowUps,
      },
      trends,
      sourceDistribution,
      applicationStageCounts,
      recentEnquiries,
      upcomingFollowUps,
    };
  }

  async getReports(tenantId: string) {
    const [enquiries, applications, classes, tenant] = await Promise.all([
      this.prisma.enquiry.findMany({
        where: { tenantId },
        select: {
          id: true,
          interestedClass: true,
          assignedCounsellorName: true,
          status: true,
          pipelineStage: true,
        },
      }),
      this.prisma.admissionApplication.findMany({
        where: { tenantId },
        select: {
          id: true,
          applyingForClass: true,
          status: true,
        },
      }),
      this.prisma.class.findMany({
        where: { tenantId },
        include: {
          sections: {
            select: {
              capacity: true,
              _count: { select: { students: true } },
            },
          },
        },
      }),
      this.prisma.tenant.findUnique({
        where: { id: tenantId },
        select: { studentCapacity: true },
      }),
    ]);

    const classNames = new Set<string>([
      ...classes.map((c) => c.name),
      ...enquiries.map((e) => e.interestedClass),
      ...applications.map((a) => a.applyingForClass),
    ]);

    const classMap = new Map(classes.map((c) => [c.name.toLowerCase(), c]));

    const classCapacity = Array.from(classNames).map((className) => {
      const cls = classMap.get(className.toLowerCase());
      const sectionCap = cls
        ? cls.sections.reduce((acc, s) => acc + (s.capacity || 40), 0)
        : 40;
      const enrolledInSections = cls
        ? cls.sections.reduce((acc, s) => acc + (s._count?.students || 0), 0)
        : 0;
      const enqForClass = enquiries.filter(
        (e) => e.interestedClass.toLowerCase() === className.toLowerCase()
      ).length;
      const appsForClass = applications.filter(
        (a) => a.applyingForClass.toLowerCase() === className.toLowerCase()
      ).length;
      const enrolledApps = applications.filter(
        (a) =>
          a.applyingForClass.toLowerCase() === className.toLowerCase() &&
          a.status === 'ENROLLED'
      ).length;

      return {
        className,
        capacity: sectionCap,
        enquiries: enqForClass,
        applications: appsForClass,
        enrolled: Math.max(enrolledInSections, enrolledApps),
      };
    });

    const counsellorBuckets = new Map<
      string,
      { name: string; totalEnquiries: number; converted: number; pending: number }
    >();

    for (const enq of enquiries) {
      const name = (enq.assignedCounsellorName || 'Unassigned').trim();
      const row = counsellorBuckets.get(name) || {
        name,
        totalEnquiries: 0,
        converted: 0,
        pending: 0,
      };
      row.totalEnquiries += 1;
      if (enq.pipelineStage === 'ADMITTED' || enq.status === 'ADMITTED') {
        row.converted += 1;
      } else if (enq.status !== 'CLOSED' && enq.status !== 'REJECTED') {
        row.pending += 1;
      }
      counsellorBuckets.set(name, row);
    }

    const counsellorPerformance = Array.from(counsellorBuckets.values()).map((c) => ({
      ...c,
      conversionRate:
        c.totalEnquiries > 0
          ? Math.round((c.converted / c.totalEnquiries) * 100)
          : 0,
    }));

    return {
      success: true,
      licensedCapacity: tenant?.studentCapacity || 0,
      classCapacity,
      counsellorPerformance,
    };
  }

  async listCounsellors(tenantId: string) {
    const memberships = await this.prisma.tenantMembership.findMany({
      where: {
        tenantId,
        isActive: true,
        role: { in: ['PRINCIPAL', 'VICE_PRINCIPAL', 'TEACHER'] },
      },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    return {
      success: true,
      counsellors: memberships.map((m) => ({
        id: m.user.id,
        name: m.user.name,
        email: m.user.email,
        role: m.role,
        designation: m.designation || m.role,
      })),
    };
  }
}

