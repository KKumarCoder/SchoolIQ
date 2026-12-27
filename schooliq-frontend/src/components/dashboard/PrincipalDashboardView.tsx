"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Camera,
  ClipboardCheck,
  GraduationCap,
  IndianRupee,
  RefreshCw,
  Upload,
  UserPlus,
  Users,
} from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  DashboardGatePassSummary,
  DashboardAttendancePulse,
  DashboardPendingApprovals,
  DashboardExamPulse,
} from "@/components/dashboard/SmartShortcutsCard";
import {
  DashboardAnalyticsRow,
  LiveGatePassWidget,
} from "@/components/dashboard/DashboardAnalyticsRow";
import { QuickActionsDockCard } from "@/components/dashboard/QuickActionsDockCard";
import { TodayActivitiesPlanCard } from "@/components/dashboard/TodayActivitiesPlanCard";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  AdmissionDataPoint,
  FeeCollectionDataPoint,
  BusTrackingItem,
  RecentActivityItem,
} from "@/types/dashboard";
import { getActiveAuthSession } from "@/services/masterAdminStore";
import { getRolePolicy, normalizeRole } from "@/lib/rbac";

interface SchoolDashboardOverviewResponse {
  success: boolean;
  tenantId: string;
  kpis: {
    totalStudents: number;
    totalTeachers: number;
    newEnquiries: number;
    applicationsCount: number;
    todayAttendancePercent: number | null;
    hasAttendanceRecordsToday: boolean;
    feeCollectionMtdInr: number | null;
    pendingDuesInr: number | null;
    hasFinanceLedger: boolean;
  };
  gatePassSummary?: DashboardGatePassSummary;
  attendancePulse?: DashboardAttendancePulse;
  pendingApprovals?: DashboardPendingApprovals;
  examPulse?: DashboardExamPulse;
  admissionTrend: AdmissionDataPoint[];
  feeCollectionData: FeeCollectionDataPoint[];
  busFleet: BusTrackingItem[];
  recentActivities: RecentActivityItem[];
}

export const PrincipalDashboardView: React.FC = () => {
  const [overview, setOverview] =
    useState<SchoolDashboardOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [unauthorized, setUnauthorized] = useState(false);
  const [activeRole, setActiveRole] = useState<string | undefined>(undefined);
  const [enabledModules, setEnabledModules] = useState<string[]>([]);

  const fetchOverview = useCallback(async () => {
    setApiError(null);
    setUnauthorized(false);
    try {
      const res = await fetch("/api/school/dashboard/overview", {
        cache: "no-store",
      });
      if (res.status === 401 || res.status === 403) {
        setUnauthorized(true);
        setLoading(false);
        return;
      }
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        setApiError(
          data?.message ||
            data?.error ||
            `Dashboard API failed (HTTP ${res.status}).`
        );
        setLoading(false);
        return;
      }
      setOverview(data as SchoolDashboardOverviewResponse);
    } catch (err: unknown) {
      setApiError(
        err instanceof Error
          ? err.message
          : "Unable to connect to SchoolIQ backend server."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const syncSessionContext = () => {
      const session = getActiveAuthSession();
      setActiveRole(session?.user?.role);
      setEnabledModules((session?.tenant?.enabledModules || []) as string[]);
    };

    const timer = setTimeout(() => {
      if (!active) return;
      syncSessionContext();
      void fetchOverview();
    }, 0);

    window.addEventListener("schooliq_session_updated", syncSessionContext);
    return () => {
      active = false;
      clearTimeout(timer);
      window.removeEventListener("schooliq_session_updated", syncSessionContext);
    };
  }, [fetchOverview]);

  const k = overview?.kpis;
  const studentAtt = overview?.attendancePulse?.students;
  const staffAtt = overview?.attendancePulse?.staff;
  const rolePolicy = getRolePolicy(activeRole);
  const gpSummary = overview?.gatePassSummary as
    | {
        issuedToday?: number;
        activeToday?: number;
        exitedToday?: number;
        pendingApproval?: number;
      }
    | undefined;

  return (
    <DashboardLayout>
      <div className="mx-auto w-full max-w-[1600px] space-y-5">
        {unauthorized ? (
          <Card className="flex items-center justify-between gap-3 border border-amber-200 bg-amber-50 p-6 text-xs text-amber-900">
            <span>
              Your session is not authorized for this school dashboard. Please sign in again.
            </span>
            <Link href="/">
              <Button size="sm" className="h-8 text-xs">
                Sign In
              </Button>
            </Link>
          </Card>
        ) : apiError ? (
          <Card className="flex items-center justify-between gap-3 border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
              <span className="font-semibold">{apiError}</span>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                setLoading(true);
                void fetchOverview();
              }}
              className="h-8 border-rose-300 text-xs text-rose-700"
            >
              <RefreshCw className="mr-1 h-3.5 w-3.5" />
              Retry
            </Button>
          </Card>
        ) : loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Card
                key={i}
                className="h-28 animate-pulse rounded-2xl border border-slate-200/80 bg-white dark:bg-[#112240]"
              />
            ))}
          </div>
        ) : normalizeRole(activeRole) === "TEACHER" ? (
          <section
            aria-label="Teacher OMR Workspace"
            className="grid grid-cols-1 gap-4 md:grid-cols-2"
          >
            <Card className="flex flex-col justify-between gap-4 border-slate-200/80 p-6 shadow-sm">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 rounded-lg bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-700">
                  <ClipboardCheck className="h-3.5 w-3.5" />
                  Assigned Class &amp; Exam
                </div>
                <h2 className="text-lg font-bold text-slate-900">
                  OMR Duty &amp; Class Upload
                </h2>
                <p className="text-sm text-slate-600">
                  Apni assigned class ke students ki OMR sheets scan ya upload karein.
                </p>
              </div>
              <div>
                <Link href="/examination/omr-upload">
                  <Button className="w-full gap-2 sm:w-auto">
                    Open Teacher Upload
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </Card>

            <Card className="flex flex-col justify-between gap-4 border-slate-200/80 p-6 shadow-sm">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                  <Camera className="h-3.5 w-3.5" />
                  Quick Scan / Upload OMR
                </div>
                <h2 className="text-lg font-bold text-slate-900">
                  Scan with Camera or Upload PDF
                </h2>
                <p className="text-sm text-slate-600">
                  Mobile camera se OMR scan karein ya PDF / image file upload karein.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Link href="/examination/omr-scanner">
                  <Button variant="primary" className="gap-2">
                    <Camera className="h-4 w-4" />
                    OMR Scanner
                  </Button>
                </Link>
                <Link href="/examination/omr-upload">
                  <Button variant="outline" className="gap-2">
                    <Upload className="h-4 w-4" />
                    Upload PDF / Photo
                  </Button>
                </Link>
              </div>
            </Card>
          </section>
        ) : (
          <>
            {/* TOP ROW: 5 KPI SUMMARY CARDS (Exact SchoolIQ Design) */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {/* Total Students */}
              <Link
                href="/students"
                className="block cursor-pointer rounded-2xl border border-t-4 border-slate-200 border-t-[#1F74C9] bg-white p-4 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700/70 dark:bg-[#112240]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11.5px] font-semibold text-slate-500 dark:text-slate-400">
                      Total Students
                    </p>
                    <p className="mt-1 font-mono text-[26px] font-bold leading-none text-[#0F294A] tabular-nums dark:text-white">
                      {(k?.totalStudents ?? 0).toLocaleString("en-IN")}
                    </p>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1F74C9]/10 text-[#1F74C9]">
                    <Users className="h-4 w-4" />
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-2.5 font-mono text-[10.5px] font-bold dark:border-slate-700/60">
                  <span className="rounded-md border border-emerald-200/70 bg-emerald-50 px-2 py-0.5 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
                    P: {(studentAtt?.present ?? 0).toLocaleString("en-IN")}
                  </span>
                  <span className="rounded-md border border-rose-200/70 bg-rose-50 px-2 py-0.5 text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300">
                    A: {(studentAtt?.absent ?? 0).toLocaleString("en-IN")}
                  </span>
                </div>
              </Link>

              {/* Total Staff (matches Staff & HR Command Center: all active school staff) */}
              <Link
                href="/staff"
                className="block cursor-pointer rounded-2xl border border-t-4 border-slate-200 border-t-[#0FA990] bg-white p-4 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700/70 dark:bg-[#112240]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11.5px] font-semibold text-slate-500 dark:text-slate-400">
                      Total Staff
                    </p>
                    <p className="mt-1 font-mono text-[26px] font-bold leading-none text-[#0F294A] tabular-nums dark:text-white">
                      {(staffAtt?.total ?? k?.totalTeachers ?? 0).toLocaleString("en-IN")}
                    </p>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0FA990]/10 text-[#0FA990]">
                    <GraduationCap className="h-4 w-4" />
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-2.5 font-mono text-[10.5px] font-bold dark:border-slate-700/60">
                  <span className="rounded-md border border-emerald-200/70 bg-emerald-50 px-2 py-0.5 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
                    P: {(staffAtt?.present ?? 0).toLocaleString("en-IN")}
                  </span>
                  <span className="rounded-md border border-rose-200/70 bg-rose-50 px-2 py-0.5 text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300">
                    A: {(staffAtt?.absent ?? 0).toLocaleString("en-IN")}
                  </span>
                </div>
              </Link>

              {/* Admission Enquiries */}
              <Link
                href="/admissions/enquiries"
                className="block cursor-pointer rounded-2xl border border-t-4 border-slate-200 border-t-[#0F294A] bg-white p-4 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700/70 dark:border-t-sky-400 dark:bg-[#112240]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11.5px] font-semibold text-slate-500 dark:text-slate-400">
                      Admission Enquiries
                    </p>
                    <p className="mt-1 font-mono text-[26px] font-bold leading-none text-[#0F294A] tabular-nums dark:text-white">
                      {(k?.newEnquiries ?? 0).toLocaleString("en-IN")}
                    </p>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0F294A]/10 text-[#0F294A] dark:bg-sky-400/15 dark:text-sky-300">
                    <UserPlus className="h-4 w-4" />
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] dark:border-slate-700/60">
                  <span className="font-medium text-slate-400">New intake leads</span>
                  <span className="font-mono font-bold text-[#0FA990]">
                    +{k?.applicationsCount ?? 0} Adm
                  </span>
                </div>
              </Link>

              {/* Fee Collection (MTD) */}
              <Link
                href="/fees"
                className="block cursor-pointer rounded-2xl border border-t-4 border-slate-200 border-t-amber-500 bg-white p-4 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700/70 dark:bg-[#112240]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11.5px] font-semibold text-slate-500 dark:text-slate-400">
                      Fee Collection (MTD)
                    </p>
                    <p className="mt-2 text-[18px] font-extrabold leading-none text-[#0F294A] dark:text-white">
                      {k?.hasFinanceLedger && k.feeCollectionMtdInr !== null
                        ? `₹${k.feeCollectionMtdInr.toLocaleString("en-IN")}`
                        : "Unavailable"}
                    </p>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                    <IndianRupee className="h-4 w-4" />
                  </span>
                </div>
                <div className="mt-3 border-t border-slate-100 pt-2.5 text-[11px] font-medium text-slate-400 dark:border-slate-700/60">
                  {k?.hasFinanceLedger ? "Live receipts synced" : "No receipts logged yet"}
                </div>
              </Link>

              {/* Pending Dues */}
              <Link
                href="/fees"
                className="block cursor-pointer rounded-2xl border border-t-4 border-slate-200 border-t-rose-500 bg-white p-4 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700/70 dark:bg-[#112240]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11.5px] font-semibold text-slate-500 dark:text-slate-400">
                      Pending Dues
                    </p>
                    <p className="mt-2 text-[18px] font-extrabold leading-none text-[#0F294A] dark:text-white">
                      {k?.hasFinanceLedger && k.pendingDuesInr !== null
                        ? `₹${k.pendingDuesInr.toLocaleString("en-IN")}`
                        : "Unavailable"}
                    </p>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
                    <AlertTriangle className="h-4 w-4" />
                  </span>
                </div>
                <div className="mt-3 border-t border-slate-100 pt-2.5 text-[11px] font-medium text-slate-400 dark:border-slate-700/60">
                  {k?.hasFinanceLedger ? "Fee ledger synced" : "Awaiting fee ledger sync"}
                </div>
              </Link>
            </section>

            {/* MIDDLE ROW: 2 Equal Columns (Admission & Enquiry Overview | Fee Collection Trend) */}
            <DashboardAnalyticsRow
              admissionTrend={overview?.admissionTrend as Array<{ date?: string; label?: string; enquiries?: number; admissions?: number }>}
              feeCollectionData={overview?.feeCollectionData as Array<{ label?: string; month?: string; collected?: number; pending?: number }>}
            />

            {/* BOTTOM ROW: 3 Equal Columns (Quick Actions Dock | Today Activities Plan | Live Gate Pass Monitor) */}
            <section className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-3">
              <QuickActionsDockCard
                studentCount={k?.totalStudents ?? 0}
                facultyCount={staffAtt?.total ?? k?.totalTeachers ?? 0}
                enabledModules={enabledModules}
                canViewFinance={rolePolicy.canViewFinance}
              />
              <TodayActivitiesPlanCard />
              <LiveGatePassWidget summary={gpSummary} />
            </section>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};
