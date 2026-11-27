"use client";

import React, { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { AdmissionEnquiryChart } from "@/components/dashboard/AdmissionEnquiryChart";
import { FeeCollectionChart } from "@/components/dashboard/FeeCollectionChart";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { BusTrackingCard } from "@/components/dashboard/BusTrackingCard";
import { UpcomingPTMCard } from "@/components/dashboard/UpcomingPTMCard";
import { RecentActivitiesCard } from "@/components/dashboard/RecentActivitiesCard";
import { MOCK_QUICK_ACTIONS } from "@/data/mockDashboardData";
import {
  getTenantLiveMetrics,
  TenantLiveMetrics,
} from "@/services/tenantDataStore";
import { getActiveAuthSession } from "@/services/masterAdminStore";
import { getRolePolicy } from "@/lib/rbac";

export const PrincipalDashboardView: React.FC = () => {
  const [metrics, setMetrics] = useState<TenantLiveMetrics | null>(null);
  const [activeRole, setActiveRole] = useState<string | undefined>(undefined);

  useEffect(() => {
    const loadTenantData = () => {
      const session = getActiveAuthSession();
      setActiveRole(session?.user?.role);
      const tenantCode =
        session?.tenant?.schoolCode || session?.tenant?.id || "";
      if (!tenantCode) {
        setMetrics(null);
        return;
      }
      const live = getTenantLiveMetrics(tenantCode);
      setMetrics(live);
    };

    loadTenantData();

    window.addEventListener("schooliq_tenant_data_updated", loadTenantData);
    window.addEventListener("schooliq_session_updated", loadTenantData);
    return () => {
      window.removeEventListener("schooliq_tenant_data_updated", loadTenantData);
      window.removeEventListener("schooliq_session_updated", loadTenantData);
    };
  }, []);

  const totalStudents = metrics?.totalStudents ?? 0;
  const totalTeachers = metrics?.totalTeachers ?? 0;
  const newEnquiries = metrics?.newEnquiries ?? 0;
  const attendance = metrics?.todayAttendancePercent ?? 0;
  const feeCollected = metrics?.feeCollectionMtdInr ?? 0;
  const pendingDues = metrics?.pendingDuesInr ?? 0;

  const feeCollectedStr =
    feeCollected === 0
      ? "₹0"
      : feeCollected >= 100000
      ? `₹${(feeCollected / 100000).toFixed(2)} L`
      : `₹${feeCollected.toLocaleString("en-IN")}`;

  const pendingDuesStr =
    pendingDues === 0
      ? "₹0"
      : pendingDues >= 100000
      ? `₹${(pendingDues / 100000).toFixed(2)} L`
      : `₹${pendingDues.toLocaleString("en-IN")}`;

  // 6 Dynamic KPI Cards computed from the authenticated school tenant
  const kpiCards = [
    {
      id: "total-students",
      title: "Total Students",
      value: totalStudents.toLocaleString("en-IN"),
      trend: totalStudents === 0 ? "Fresh" : `+${totalStudents}`,
      trendDirection: (totalStudents === 0 ? "neutral" : "up") as "up" | "down" | "neutral",
      iconName: "Users",
      accentColor: "#2563EB",
      waveColors: ["#93C5FD", "#60A5FA", "#3B82F6"] as [string, string, string],
    },
    {
      id: "total-teachers",
      title: "Total Teachers",
      value: totalTeachers.toLocaleString("en-IN"),
      trend: totalTeachers === 0 ? "Fresh" : `+${totalTeachers}`,
      trendDirection: (totalTeachers === 0 ? "neutral" : "up") as "up" | "down" | "neutral",
      iconName: "GraduationCap",
      accentColor: "#0D9488",
      waveColors: ["#99F6E4", "#5EEAD4", "#14B8A6"] as [string, string, string],
    },
    {
      id: "new-enquiries",
      title: "New Enquiries",
      value: newEnquiries.toLocaleString("en-IN"),
      trend: newEnquiries === 0 ? "Fresh" : `+${newEnquiries}`,
      trendDirection: (newEnquiries === 0 ? "neutral" : "up") as "up" | "down" | "neutral",
      iconName: "UserPlus",
      accentColor: "#6366F1",
      waveColors: ["#C4B5FD", "#A78BFA", "#818CF8"] as [string, string, string],
    },
    {
      id: "today-attendance",
      title: "Today's Attendance",
      value: `${attendance}%`,
      trend: attendance === 0 ? "No Punches" : "Live",
      trendDirection: (attendance === 0 ? "neutral" : "up") as "up" | "down" | "neutral",
      iconName: "ClipboardCheck",
      accentColor: "#059669",
      waveColors: ["#A7F3D0", "#6EE7B7", "#10B981"] as [string, string, string],
    },
    {
      id: "fee-collection",
      title: "Fee Collection (MTD)",
      value: feeCollectedStr,
      trend: feeCollected === 0 ? "Fresh" : "Active",
      trendDirection: (feeCollected === 0 ? "neutral" : "up") as "up" | "down" | "neutral",
      iconName: "Coins",
      accentColor: "#D97706",
      waveColors: ["#FDE68A", "#FCD34D", "#F59E0B"] as [string, string, string],
    },
    {
      id: "pending-dues",
      title: "Pending Dues",
      value: pendingDuesStr,
      trend: pendingDues === 0 ? "Clear" : "Pending",
      trendDirection: (pendingDues === 0 ? "neutral" : "down") as "up" | "down" | "neutral",
      iconName: "AlertTriangle",
      accentColor: "#DC2626",
      waveColors: ["#FECDD3", "#FDA4AF", "#F43F5E"] as [string, string, string],
    },
  ];

  const rolePolicy = getRolePolicy(activeRole);
  const visibleKpiCards = kpiCards.filter((c) =>
    rolePolicy.visibleKpiIds.includes(c.id)
  );
  const visibleActions = MOCK_QUICK_ACTIONS.filter((a) =>
    rolePolicy.visibleQuickActions.includes(a.actionKey)
  );

  return (
    <DashboardLayout>
      <div className="space-y-5">
        {/* Dynamic Header with User Role Greeting & Real Date */}
        <DashboardHeader />

        {/* Role-Filtered Tenant-Isolated KPI Cards */}
        <section aria-label="Key Performance Indicators">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
            {visibleKpiCards.map((card) => (
              <MetricCard
                key={card.id}
                title={card.title}
                value={card.value}
                trend={card.trend}
                trendDirection={card.trendDirection}
                icon={card.iconName}
                accentColor={card.accentColor}
                waveColors={card.waveColors}
              />
            ))}
          </div>
        </section>

        {/* Row 1: Role-Aware Charts & Actions */}
        <section
          aria-label="Overview Charts and Actions"
          className="grid grid-cols-1 lg:grid-cols-12 gap-4"
        >
          {rolePolicy.canViewAdmissions && (
            <div className="lg:col-span-5 flex flex-col">
              <AdmissionEnquiryChart data={metrics?.admissionTrend || []} />
            </div>
          )}

          {rolePolicy.canViewFinance && (
            <div className="lg:col-span-4 flex flex-col">
              <FeeCollectionChart data={metrics?.feeCollectionData || []} />
            </div>
          )}

          {visibleActions.length > 0 && (
            <div className="lg:col-span-3 flex flex-col">
              <QuickActions actions={visibleActions} />
            </div>
          )}
        </section>

        {/* Row 2: Bus Tracking (Live), Upcoming PTM, Recent Activities */}
        <section
          aria-label="Live Operations, Conferences and Activity Feed"
          className="grid grid-cols-1 lg:grid-cols-12 gap-4"
        >
          {rolePolicy.canViewTransport && (
            <div className="lg:col-span-5 flex flex-col">
              <BusTrackingCard buses={metrics?.busFleet || []} />
            </div>
          )}

          <div className="lg:col-span-4 flex flex-col">
            <UpcomingPTMCard ptms={metrics?.upcomingPtms || []} />
          </div>

          <div className="lg:col-span-3 flex flex-col">
            <RecentActivitiesCard activities={metrics?.recentActivities || []} />
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
};

