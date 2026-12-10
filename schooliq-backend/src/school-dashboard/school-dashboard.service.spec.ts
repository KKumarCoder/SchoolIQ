import { SchoolDashboardService } from './school-dashboard.service.js';

describe('SchoolDashboardService', () => {
  it('queries strictly by tenantId and returns zero/null counts when school has no records yet', async () => {
    const prisma = {
      student: { count: vi.fn().mockResolvedValue(0) },
      tenantMembership: { count: vi.fn().mockResolvedValue(1) },
      enquiry: {
        count: vi.fn().mockResolvedValue(0),
        findMany: vi.fn().mockResolvedValue([]),
      },
      admissionApplication: {
        count: vi.fn().mockResolvedValue(0),
        findMany: vi.fn().mockResolvedValue([]),
      },
      dailyAttendance: { findMany: vi.fn().mockResolvedValue([]) },
      auditLog: { findMany: vi.fn().mockResolvedValue([]) },
    };

    const service = new SchoolDashboardService(prisma as any);
    const res = await service.getOverview('tenant-alpha');

    expect(res.success).toBe(true);
    expect(res.tenantId).toBe('tenant-alpha');
    expect(res.kpis.totalStudents).toBe(0);
    expect(res.kpis.totalTeachers).toBe(1);
    expect(res.kpis.newEnquiries).toBe(0);
    expect(res.kpis.hasAttendanceRecordsToday).toBe(false);
    expect(res.kpis.todayAttendancePercent).toBeNull();
    expect(res.kpis.hasFinanceLedger).toBe(false);
    expect(res.kpis.feeCollectionMtdInr).toBeNull();
    expect(res.recentActivities).toEqual([]);
    expect(prisma.student.count).toHaveBeenCalledWith({
      where: { tenantId: 'tenant-alpha', recordType: 'REGULAR' },
    });
  });

  it('computes live attendance percentage when DailyAttendance rows exist for tenant', async () => {
    const prisma = {
      student: { count: vi.fn().mockResolvedValue(4) },
      tenantMembership: { count: vi.fn().mockResolvedValue(2) },
      enquiry: {
        count: vi.fn().mockResolvedValue(1),
        findMany: vi
          .fn()
          .mockResolvedValue([{ createdAt: new Date('2026-11-10T00:00:00Z') }]),
      },
      admissionApplication: {
        count: vi.fn().mockResolvedValue(1),
        findMany: vi
          .fn()
          .mockResolvedValue([{ createdAt: new Date('2026-11-12T00:00:00Z') }]),
      },
      dailyAttendance: {
        findMany: vi
          .fn()
          .mockResolvedValue([
            { status: 'PRESENT' },
            { status: 'LATE' },
            { status: 'ABSENT' },
            { status: 'PRESENT' },
          ]),
      },
      auditLog: { findMany: vi.fn().mockResolvedValue([]) },
    };

    const service = new SchoolDashboardService(prisma as any);
    const res = await service.getOverview('tenant-beta');

    expect(res.kpis.hasAttendanceRecordsToday).toBe(true);
    expect(res.kpis.todayAttendancePercent).toBe(75);
    expect(res.admissionTrend).toHaveLength(1);
    expect(res.admissionTrend[0]).toEqual({
      month: 'Nov 26',
      enquiries: 1,
      admissions: 1,
    });
  });
});

