"use client";

import {
  AdmissionDataPoint,
  FeeCollectionDataPoint,
  BusTrackingItem,
  UpcomingPTMItem,
  RecentActivityItem,
} from "@/types/dashboard";
import { Student } from "@/types/students";
import { Enquiry } from "@/types/admissions";
import { getActiveAuthSession } from "./masterAdminStore";

export interface TenantLiveMetrics {
  tenantId: string;
  totalStudents: number;
  totalTeachers: number;
  newEnquiries: number;
  todayAttendancePercent: number;
  feeCollectionMtdInr: number;
  pendingDuesInr: number;
  admissionTrend: AdmissionDataPoint[];
  feeCollectionData: FeeCollectionDataPoint[];
  busFleet: BusTrackingItem[];
  upcomingPtms: UpcomingPTMItem[];
  recentActivities: RecentActivityItem[];
  isFreshOnboarding: boolean;
  lastUpdatedAt: string;
}

export const getFreshSchoolZeroState = (
  tenantId: string
): TenantLiveMetrics => ({
  tenantId,
  totalStudents: 0,
  totalTeachers: 0,
  newEnquiries: 0,
  todayAttendancePercent: 0,
  feeCollectionMtdInr: 0,
  pendingDuesInr: 0,
  admissionTrend: [],
  feeCollectionData: [],
  busFleet: [],
  upcomingPtms: [],
  recentActivities: [],
  isFreshOnboarding: true,
  lastUpdatedAt: new Date().toISOString(),
});

export function getTenantLiveMetrics(
  tenantCodeOrId?: string
): TenantLiveMetrics {
  const activeSession =
    typeof window !== "undefined" ? getActiveAuthSession() : null;
  const resolved =
    tenantCodeOrId ||
    activeSession?.tenant?.schoolCode ||
    activeSession?.tenant?.id ||
    "UNSET";
  return getFreshSchoolZeroState(resolved);
}

export function saveTenantLiveMetrics(_metrics: TenantLiveMetrics): void {
  // Persisted records are stored exclusively in PostgreSQL via backend APIs.
}

export function addStudentToTenant(
  tenantId: string,
  _studentName: string,
  _grade?: string
): TenantLiveMetrics {
  return getFreshSchoolZeroState(tenantId);
}

export function addEnquiryToTenant(
  tenantId: string,
  _leadName: string,
  _grade?: string
): TenantLiveMetrics {
  return getFreshSchoolZeroState(tenantId);
}

export function recordAttendanceToTenant(
  tenantId: string,
  _attendancePercent: number
): TenantLiveMetrics {
  return getFreshSchoolZeroState(tenantId);
}

export function recordFeeToTenant(
  tenantId: string,
  _amountInr: number,
  _receiptNo?: string
): TenantLiveMetrics {
  return getFreshSchoolZeroState(tenantId);
}

export function getTenantStudentsList(_tenantCodeOrId?: string): Student[] {
  return [];
}

export function saveTenantStudent(
  _tenantCodeOrId: string | undefined,
  _student: Student
): Student[] {
  return [];
}

export function getTenantEnquiriesList(_tenantCodeOrId?: string): Enquiry[] {
  return [];
}

export function saveTenantEnquiry(
  _tenantCodeOrId: string | undefined,
  _enquiry: Enquiry
): Enquiry[] {
  return [];
}
