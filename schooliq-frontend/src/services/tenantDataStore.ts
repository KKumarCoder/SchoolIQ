"use client";

import {
  KPICardData,
  AdmissionDataPoint,
  FeeCollectionDataPoint,
  BusTrackingItem,
  UpcomingPTMItem,
  RecentActivityItem,
  QuickActionItem,
} from "@/types/dashboard";
import { Student } from "@/types/students";
import { MOCK_STUDENTS } from "@/data/students/mockData";
import { Enquiry } from "@/types/admissions";
import { MOCK_ENQUIRIES } from "@/data/admissions/mockData";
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

const STORAGE_PREFIX = "schooliq_tenant_data_v2_";

/**
 * Default zero state for any newly onboarded, fresh school tenant.
 * Guarantees that no demo, test, or foreign school data appears in a new school's workspace.
 */
export const getFreshSchoolZeroState = (tenantId: string): TenantLiveMetrics => ({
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

/**
 * Retrieve tenant-isolated metrics strictly scoped by the authenticated school tenant ID.
 * Never leaks data between different schools.
 */
export function getTenantLiveMetrics(tenantCodeOrId?: string): TenantLiveMetrics {
  if (typeof window === "undefined") {
    return getFreshSchoolZeroState(tenantCodeOrId || "unknown");
  }

  // 1. Resolve active tenant from authenticated session
  const activeSession = getActiveAuthSession();
  const resolvedTenantId =
    tenantCodeOrId ||
    activeSession?.tenant?.schoolCode ||
    activeSession?.tenant?.id ||
    "DEFAULT-NEW";

  const isDemo =
    resolvedTenantId === "DEMO-SANDBOX-01" ||
    resolvedTenantId.toLowerCase().includes("demo");

  const storageKey = `${STORAGE_PREFIX}${resolvedTenantId.toUpperCase()}`;

  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.totalStudents === "number") {
        return parsed;
      }
    }
  } catch (err) {
    console.warn(`Error reading tenant data for ${resolvedTenantId}:`, err);
  }

  // 2. If it is a real registered school tenant that just onboarded, initialize with ZERO data
  const freshState = getFreshSchoolZeroState(resolvedTenantId);
  try {
    localStorage.setItem(storageKey, JSON.stringify(freshState));
  } catch {}

  return freshState;
}

/**
 * Save tenant metrics strictly to this tenant's isolated storage namespace.
 */
export function saveTenantLiveMetrics(metrics: TenantLiveMetrics): void {
  if (typeof window === "undefined" || !metrics.tenantId) return;
  const storageKey = `${STORAGE_PREFIX}${metrics.tenantId.toUpperCase()}`;
  try {
    localStorage.setItem(storageKey, JSON.stringify(metrics));
    window.dispatchEvent(
      new CustomEvent("schooliq_tenant_data_updated", { detail: metrics })
    );
  } catch (err) {
    console.warn(`Error saving tenant data for ${metrics.tenantId}:`, err);
  }
}

/**
 * Add a new student to the isolated school tenant.
 * Increments Total Students for THIS school only.
 */
export function addStudentToTenant(
  tenantId: string,
  studentName: string,
  grade: string = "Class 1"
): TenantLiveMetrics {
  const current = getTenantLiveMetrics(tenantId);
  const updated: TenantLiveMetrics = {
    ...current,
    totalStudents: current.totalStudents + 1,
    isFreshOnboarding: false,
    lastUpdatedAt: new Date().toISOString(),
    recentActivities: [
      {
        id: `act-${Date.now()}`,
        title: `Student Enrolled: ${studentName}`,
        description: `Admitted to ${grade}. Generated official Student Information Profile.`,
        timestamp: new Date().toISOString(),
        timeAgo: "Just now",
        category: "enquiry",
      },
      ...current.recentActivities.slice(0, 9),
    ],
  };
  saveTenantLiveMetrics(updated);
  return updated;
}

/**
 * Record a new enquiry for THIS school only.
 */
export function addEnquiryToTenant(
  tenantId: string,
  leadName: string,
  grade: string = "Grade 1"
): TenantLiveMetrics {
  const current = getTenantLiveMetrics(tenantId);
  const updated: TenantLiveMetrics = {
    ...current,
    newEnquiries: current.newEnquiries + 1,
    isFreshOnboarding: false,
    lastUpdatedAt: new Date().toISOString(),
    admissionTrend:
      current.admissionTrend.length > 0
        ? [
            ...current.admissionTrend.slice(0, -1),
            {
              month: "Today",
              enquiries:
                (current.admissionTrend[current.admissionTrend.length - 1]
                  ?.enquiries || 0) + 1,
              admissions:
                current.admissionTrend[current.admissionTrend.length - 1]
                  ?.admissions || 0,
            },
          ]
        : [{ month: "Today", enquiries: 1, admissions: 0 }],
    recentActivities: [
      {
        id: `act-${Date.now()}`,
        title: `New Admission Lead: ${leadName}`,
        description: `Enquiry logged for ${grade} admission. Assigned to admissions desk.`,
        timestamp: new Date().toISOString(),
        timeAgo: "Just now",
        category: "enquiry",
      },
      ...current.recentActivities.slice(0, 9),
    ],
  };
  saveTenantLiveMetrics(updated);
  return updated;
}

/**
 * Record attendance punch for THIS school only.
 */
export function recordAttendanceToTenant(
  tenantId: string,
  attendancePercent: number
): TenantLiveMetrics {
  const current = getTenantLiveMetrics(tenantId);
  const updated: TenantLiveMetrics = {
    ...current,
    todayAttendancePercent: attendancePercent,
    isFreshOnboarding: false,
    lastUpdatedAt: new Date().toISOString(),
    recentActivities: [
      {
        id: `act-${Date.now()}`,
        title: `Attendance Computed: ${attendancePercent}%`,
        description: `Daily roll-call attendance session synchronized successfully.`,
        timestamp: new Date().toISOString(),
        timeAgo: "Just now",
        category: "attendance",
      },
      ...current.recentActivities.slice(0, 9),
    ],
  };
  saveTenantLiveMetrics(updated);
  return updated;
}

/**
 * Record fee transaction for THIS school only.
 */
export function recordFeeToTenant(
  tenantId: string,
  amountInr: number,
  receiptNo: string = `REC-${Date.now().toString().slice(-4)}`
): TenantLiveMetrics {
  const current = getTenantLiveMetrics(tenantId);
  const updated: TenantLiveMetrics = {
    ...current,
    feeCollectionMtdInr: current.feeCollectionMtdInr + amountInr,
    isFreshOnboarding: false,
    lastUpdatedAt: new Date().toISOString(),
    recentActivities: [
      {
        id: `act-${Date.now()}`,
        title: `Fee Collected: ₹${amountInr.toLocaleString("en-IN")}`,
        description: `Official Receipt #${receiptNo} generated and dispatched.`,
        timestamp: new Date().toISOString(),
        timeAgo: "Just now",
        category: "fee",
      },
      ...current.recentActivities.slice(0, 9),
    ],
  };
  saveTenantLiveMetrics(updated);
  return updated;
}

const STUDENTS_STORAGE_PREFIX = "schooliq_students_";
const ENQUIRIES_STORAGE_PREFIX = "schooliq_enquiries_";

/**
 * Retrieve tenant-isolated student list.
 * Demo school starts with demo students; newly onboarded schools start with 0 students.
 */
export function getTenantStudentsList(tenantCodeOrId?: string): Student[] {
  if (typeof window === "undefined") return [];
  const activeSession = getActiveAuthSession();
  const resolvedTenantId =
    tenantCodeOrId ||
    activeSession?.tenant?.schoolCode ||
    activeSession?.tenant?.id ||
    "DEFAULT-NEW";

  const isDemo =
    resolvedTenantId === "DEMO-SANDBOX-01" ||
    resolvedTenantId.toLowerCase().includes("demo") ||
    resolvedTenantId === "SRPS";

  const storageKey = `${STUDENTS_STORAGE_PREFIX}${resolvedTenantId.toUpperCase()}`;
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}

  // If demo tenant and no custom list stored, use MOCK_STUDENTS
  if (isDemo) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(MOCK_STUDENTS));
    } catch {}
    return MOCK_STUDENTS;
  }

  // Newly onboarded actual school starts fresh with 0 students
  return [];
}

/**
 * Save new student record for THIS school tenant only.
 */
export function saveTenantStudent(
  tenantCodeOrId: string | undefined,
  student: Student
): Student[] {
  if (typeof window === "undefined") return [];
  const activeSession = getActiveAuthSession();
  const resolvedTenantId =
    tenantCodeOrId ||
    activeSession?.tenant?.schoolCode ||
    activeSession?.tenant?.id ||
    "DEFAULT-NEW";

  const storageKey = `${STUDENTS_STORAGE_PREFIX}${resolvedTenantId.toUpperCase()}`;
  const current = getTenantStudentsList(resolvedTenantId);
  const exists = current.some((s) => s.id === student.id || s.admissionNumber === student.admissionNumber);
  const updated = exists
    ? current.map((s) => (s.id === student.id || s.admissionNumber === student.admissionNumber ? student : s))
    : [student, ...current];

  try {
    localStorage.setItem(storageKey, JSON.stringify(updated));

    // Also update kiosk cache so hardware scanner immediately recognizes this student
    try {
      const kioskRaw = localStorage.getItem("schooliq_students_cache_v1");
      let kioskList: Student[] = [];
      if (kioskRaw) {
        try {
          kioskList = JSON.parse(kioskRaw);
        } catch {}
      }
      const kioskUpdated = [student, ...kioskList.filter((s) => s.id !== student.id && s.admissionNumber !== student.admissionNumber)];
      localStorage.setItem("schooliq_students_cache_v1", JSON.stringify(kioskUpdated));
    } catch {}

    window.dispatchEvent(
      new CustomEvent("schooliq_students_updated", { detail: updated })
    );
  } catch {}

  // Also update tenant dashboard metrics: totalStudents + 1
  addStudentToTenant(resolvedTenantId, student.fullName, `${student.currentClass}-${student.currentSection}`);
  return updated;
}

/**
 * Retrieve tenant-isolated enquiries list.
 */
export function getTenantEnquiriesList(tenantCodeOrId?: string): Enquiry[] {
  if (typeof window === "undefined") return [];
  const activeSession = getActiveAuthSession();
  const resolvedTenantId =
    tenantCodeOrId ||
    activeSession?.tenant?.schoolCode ||
    activeSession?.tenant?.id ||
    "DEFAULT-NEW";

  const isDemo =
    resolvedTenantId === "DEMO-SANDBOX-01" ||
    resolvedTenantId.toLowerCase().includes("demo") ||
    resolvedTenantId === "SRPS";

  const storageKey = `${ENQUIRIES_STORAGE_PREFIX}${resolvedTenantId.toUpperCase()}`;
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}

  if (isDemo) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(MOCK_ENQUIRIES));
    } catch {}
    return MOCK_ENQUIRIES;
  }

  return [];
}

/**
 * Save new enquiry record for THIS school tenant only.
 */
export function saveTenantEnquiry(
  tenantCodeOrId: string | undefined,
  enquiry: Enquiry
): Enquiry[] {
  if (typeof window === "undefined") return [];
  const activeSession = getActiveAuthSession();
  const resolvedTenantId =
    tenantCodeOrId ||
    activeSession?.tenant?.schoolCode ||
    activeSession?.tenant?.id ||
    "DEFAULT-NEW";

  const storageKey = `${ENQUIRIES_STORAGE_PREFIX}${resolvedTenantId.toUpperCase()}`;
  const current = getTenantEnquiriesList(resolvedTenantId);
  const updated = [enquiry, ...current];
  try {
    localStorage.setItem(storageKey, JSON.stringify(updated));
    window.dispatchEvent(
      new CustomEvent("schooliq_enquiries_updated", { detail: updated })
    );
  } catch {}

  // Also update tenant dashboard metrics: newEnquiries + 1
  addEnquiryToTenant(resolvedTenantId, enquiry.studentName, enquiry.interestedClass);
  return updated;
}
