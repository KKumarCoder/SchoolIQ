"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Building2,
  Shield,
  CheckCircle2,
  Users,
  Search,
  Plus,
  Copy,
  Sliders,
  Lock,
  History,
  Calendar,
  Building,
  CreditCard,
  IndianRupee,
  Layers as LayersIcon,
  ArrowRight,
  CheckCircle,
  Clock,
  Settings as SettingsIcon,
  AlertCircle,
  RefreshCw,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SchoolLogoAvatar } from "@/components/common/SchoolLogoAvatar";
import { getAppBaseUrl } from "@/lib/utils";
import {
  SchoolTenant,
  PLATFORM_MODULES,
  ModuleKey,
} from "@/types/masterAdmin";
import {
  getActiveAuthSession,
  syncSchoolsFromDb,
  updateSchoolModulesRemote,
} from "@/services/masterAdminStore";
import { ManageSchoolModal } from "./ManageSchoolModal";
import { AddTeamMemberModal } from "./AddTeamMemberModal";
import {
  PlatformUsageChart,
  SchoolsByPlanChart,
  MonthlyUsagePoint,
  PlanBreakdownPoint,
} from "./charts/MasterAdminCharts";

interface OverviewResponse {
  success: boolean;
  kpis: {
    totalSchools: number;
    activeSchools: number;
    activeModules: number;
    totalUsers: number;
    activeSubscriptions: number;
    openTicketsCount: number;
    revenue: {
      hasRecordedPayments: boolean;
      recordedRevenueInr: number | null;
      paidSubscriptionsCount: number;
      note: string;
    };
  };
  monthlyUsage: MonthlyUsagePoint[];
  schoolsByPlan: PlanBreakdownPoint[];
  recentSchools: Array<{
    id: string;
    schoolCode: string;
    name: string;
    city: string;
    state: string;
    status: string;
    logoUrl?: string | null;
    modulesCount: number;
    planName: string;
    createdAt: string;
  }>;
  moduleLibrary: Array<{
    id: string;
    key: string;
    name: string;
    shortCode: string;
    iconName: string;
    version: string;
    activeTenantsCount: number;
  }>;
  recentActivities: Array<{
    id: string;
    action: string;
    resource: string;
    details: Record<string, unknown>;
    createdAt: string;
    actorName: string;
    schoolName: string;
    schoolCode: string;
  }>;
}

interface MasterUserItem {
  membershipId: string;
  userId: string;
  fullName: string;
  email: string;
  role: string;
  designation?: string | null;
  scope: "INTERNAL_ORG" | "SCHOOL_ROLE";
  isActive: boolean;
  tenantCode: string;
  tenantName: string;
  createdAt: string;
}

interface AuditLogApiItem {
  id: string;
  createdAt: string;
  actorName: string;
  actorEmail?: string | null;
  schoolName: string;
  schoolCode: string;
  action: string;
  resource: string;
  details: Record<string, unknown>;
}

export const MasterAdminDashboardView: React.FC = () => {
  const [adminName, setAdminName] = useState("Platform Super Admin");
  const [todayLabel, setTodayLabel] = useState("");

  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [schools, setSchools] = useState<SchoolTenant[]>([]);
  const [teamUsers, setTeamUsers] = useState<MasterUserItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogApiItem[]>([]);

  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isUnauthorized, setIsUnauthorized] = useState(false);

  const [activeTab, setActiveTab] = useState<
    "schools" | "matrix" | "team" | "audit"
  >("schools");

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [planFilter, setPlanFilter] = useState<string>("All");

  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [selectedSchoolForManage, setSelectedSchoolForManage] =
    useState<SchoolTenant | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchAllMasterData = useCallback(async () => {
    setApiError(null);
    setIsUnauthorized(false);
    try {
      const [overviewRes, usersRes, auditRes, dbSchools] = await Promise.all([
        fetch("/api/master/overview", { cache: "no-store" }),
        fetch("/api/master/users?scope=INTERNAL_ORG&limit=50", {
          cache: "no-store",
        }),
        fetch("/api/master/audit-logs?limit=25", { cache: "no-store" }),
        syncSchoolsFromDb(),
      ]);

      if (overviewRes.status === 401 || overviewRes.status === 403) {
        setIsUnauthorized(true);
        setLoading(false);
        return;
      }

      const overviewJson = await overviewRes.json().catch(() => null);
      if (!overviewRes.ok || !overviewJson?.success) {
        setApiError(
          overviewJson?.message ||
            overviewJson?.error ||
            `Backend returned HTTP ${overviewRes.status}. Please check backend connection and retry.`
        );
        setLoading(false);
        return;
      }

      setOverview(overviewJson as OverviewResponse);
      setSchools(dbSchools);

      if (usersRes.ok) {
        const usersJson = await usersRes.json().catch(() => null);
        if (usersJson?.success && Array.isArray(usersJson.items)) {
          setTeamUsers(usersJson.items);
        }
      }

      if (auditRes.ok) {
        const auditJson = await auditRes.json().catch(() => null);
        if (auditJson?.success && Array.isArray(auditJson.items)) {
          setAuditLogs(auditJson.items);
        }
      }
    } catch (err: unknown) {
      setApiError(
        err instanceof Error
          ? err.message
          : "Unable to reach Master Admin backend API."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const initDashboard = () => {
      if (!active) return;
      const session = getActiveAuthSession();
      if (session?.user?.name) {
        setAdminName(session.user.name);
      }
      setTodayLabel(
        new Date().toLocaleDateString("en-IN", {
          weekday: "short",
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      );
      void fetchAllMasterData();
    };

    const timer = setTimeout(initDashboard, 0);
    const handleUpdate = () => {
      void fetchAllMasterData();
    };
    window.addEventListener("schooliq_tenants_updated", handleUpdate);
    window.addEventListener("schooliq_team_updated", handleUpdate);
    return () => {
      active = false;
      clearTimeout(timer);
      window.removeEventListener("schooliq_tenants_updated", handleUpdate);
      window.removeEventListener("schooliq_team_updated", handleUpdate);
    };
  }, [fetchAllMasterData]);

  const filteredSchools = useMemo(() => {
    return schools.filter((s) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        s.name.toLowerCase().includes(q) ||
        s.schoolCode.toLowerCase().includes(q) ||
        s.city.toLowerCase().includes(q) ||
        s.adminUsername.toLowerCase().includes(q);

      const matchesStatus = statusFilter === "All" || s.status === statusFilter;
      const matchesPlan = planFilter === "All" || s.plan === planFilter;

      return matchesSearch && matchesStatus && matchesPlan;
    });
  }, [schools, searchQuery, statusFilter, planFilter]);

  const handleCopyPortalInfo = (s: SchoolTenant) => {
    const text = `School: ${s.name}\nSchool Code: ${s.schoolCode}\nPortal URL: ${getAppBaseUrl()}/portal/${encodeURIComponent(s.schoolCode)}\nAdmin Email: ${s.adminUsername}\nEnabled Modules: ${s.enabledModules.length}`;
    navigator.clipboard.writeText(text);
    setCopiedId(s.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleToggleModuleInMatrix = async (
    schoolId: string,
    modKey: ModuleKey
  ) => {
    const target = schools.find((s) => s.id === schoolId);
    if (!target) return;

    const currentModules = target.enabledModules;
    const nextModules = currentModules.includes(modKey)
      ? currentModules.filter((m) => m !== modKey)
      : [...currentModules, modKey];

    const res = await updateSchoolModulesRemote(schoolId, nextModules);
    if (!res.success) {
      setApiError(res.error || "Failed to update modules in database.");
      return;
    }
    await fetchAllMasterData();
  };

  const formatTimestamp = (iso: string) => {
    try {
      return new Date(iso).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return iso;
    }
  };

  if (isUnauthorized) {
    return (
      <Card className="p-8 border border-rose-200 bg-rose-50/70 rounded-2xl text-center space-y-3 my-6">
        <AlertCircle className="w-8 h-8 text-rose-600 mx-auto" />
        <h2 className="text-base font-bold text-slate-900">
          Master Admin Authentication Required
        </h2>
        <p className="text-xs text-slate-600">
          Your session expired or lacks Platform Super Admin authorization.
        </p>
        <Link href="/master-admin/login">
          <Button size="sm" className="bg-blue-600 text-white text-xs font-bold">
            Sign In to Master Console
          </Button>
        </Link>
      </Card>
    );
  }

  const kpis = overview?.kpis;
  const revenueDisplay = kpis
    ? kpis.revenue.hasRecordedPayments && kpis.revenue.recordedRevenueInr !== null
      ? `₹${kpis.revenue.recordedRevenueInr.toLocaleString("en-IN")}`
      : "Unavailable"
    : "—";

  return (
    <div className="space-y-5 pb-16">
      {/* 1. TOP GREETING HEADER */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Welcome back, {adminName}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Live Neon PostgreSQL overview of schools, modules, subscriptions, and platform activity.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="inline-flex items-center gap-2 h-9 px-3.5 rounded-xl bg-white border border-slate-200/90 text-xs font-semibold text-slate-700 shadow-2xs whitespace-nowrap">
            <Calendar className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span>{todayLabel || "Live"}</span>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setLoading(true);
              void fetchAllMasterData();
            }}
            leftIcon={
              <RefreshCw
                className={`w-3.5 h-3.5 text-blue-600 ${
                  loading ? "animate-spin" : ""
                }`}
              />
            }
            className="h-9 px-3.5 rounded-xl text-xs font-bold text-slate-800 border-slate-200/90 hover:border-blue-300 hover:bg-blue-50/60 hover:text-blue-700 whitespace-nowrap shadow-2xs"
          >
            Sync DB
          </Button>
        </div>
      </div>

      {/* API Error Banner (never masquerades as 0 data!) */}
      {apiError && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-rose-800">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span className="font-semibold">{apiError}</span>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              setLoading(true);
              void fetchAllMasterData();
            }}
            className="text-xs h-8 border-rose-300 text-rose-700 hover:bg-rose-100"
          >
            Retry Connection
          </Button>
        </div>
      )}

      {/* 2. 5 METRIC KPI CARDS (Skeleton on load, Real DB counts when loaded, hidden/errored when failed) */}
      {loading && !overview ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {Array.from({ length: 5 }).map((_, idx) => (
            <Card
              key={idx}
              className="border border-slate-200/80 bg-white shadow-xs p-4 rounded-2xl h-24 animate-pulse"
            >
              <div className="h-3 w-24 bg-slate-200 rounded mb-3" />
              <div className="h-6 w-16 bg-slate-200 rounded" />
            </Card>
          ))}
        </div>
      ) : overview && !apiError ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {/* Total Schools */}
          <Card className="border border-slate-200/80 bg-white shadow-xs p-4 rounded-2xl flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-500">Total Schools</p>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-slate-900">
                  {kpis!.totalSchools}
                </span>
                <span className="text-[11px] font-semibold text-slate-500">
                  {kpis!.activeSchools} active
                </span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200/60 text-blue-600 flex items-center justify-center shrink-0">
              <Building className="w-5 h-5" />
            </div>
          </Card>

          {/* Active Modules */}
          <Card className="border border-slate-200/80 bg-white shadow-xs p-4 rounded-2xl flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-500">Active Modules</p>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-slate-900">
                  {kpis!.activeModules}
                </span>
                <span className="text-[11px] font-semibold text-emerald-600">
                  Catalog DB
                </span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200/60 text-emerald-600 flex items-center justify-center shrink-0">
              <LayersIcon className="w-5 h-5" />
            </div>
          </Card>

          {/* Total Users */}
          <Card className="border border-slate-200/80 bg-white shadow-xs p-4 rounded-2xl flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-500">Total Users</p>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-slate-900">
                  {kpis!.totalUsers.toLocaleString("en-IN")}
                </span>
                <span className="text-[11px] font-semibold text-slate-500">
                  PostgreSQL
                </span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-200/60 text-purple-600 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
          </Card>

          {/* Recorded Platform Revenue */}
          <Card className="border border-slate-200/80 bg-white shadow-xs p-4 rounded-2xl flex items-center justify-between">
            <div className="space-y-1 min-w-0 pr-2">
              <p className="text-xs font-medium text-slate-500">Recorded Revenue</p>
              <div className="flex flex-col">
                <span className="text-xl font-black text-slate-900 truncate">
                  {revenueDisplay}
                </span>
                <span className="text-[10px] font-medium text-slate-400 truncate">
                  {kpis!.revenue.note}
                </span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200/60 text-amber-600 flex items-center justify-center shrink-0">
              <IndianRupee className="w-5 h-5" />
            </div>
          </Card>

          {/* Active Subscriptions */}
          <Card className="border border-slate-200/80 bg-white shadow-xs p-4 rounded-2xl flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-500">
                Active Subscriptions
              </p>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-slate-900">
                  {kpis!.activeSubscriptions}
                </span>
                <span className="text-[11px] font-semibold text-slate-500">
                  {kpis!.openTicketsCount} open tickets
                </span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-pink-50 border border-pink-200/60 text-pink-600 flex items-center justify-center shrink-0">
              <CreditCard className="w-5 h-5" />
            </div>
          </Card>
        </div>
      ) : null}

      {/* 3. CHARTS & QUICK ACTIONS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5">
          <PlatformUsageChart
            data={overview?.monthlyUsage || []}
            loading={loading && !overview}
          />
        </div>

        <div className="lg:col-span-4">
          <SchoolsByPlanChart
            data={overview?.schoolsByPlan || []}
            totalSchools={overview?.kpis.totalSchools || 0}
            loading={loading && !overview}
          />
        </div>

        <div className="lg:col-span-3">
          <Card className="border border-slate-200/80 bg-white shadow-xs p-5 rounded-2xl h-full flex flex-col justify-between">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-50 border border-blue-200/60 flex items-center justify-center text-blue-600">
                  <Zap className="w-3.5 h-3.5" />
                </div>
                <h3 className="text-xs font-bold text-slate-900 tracking-tight">
                  Quick Actions
                </h3>
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Shortcuts
              </span>
            </div>

            <div className="space-y-2 pt-3 flex-1 flex flex-col justify-center">
              <Link href="/master-admin/schools/register" className="block">
                <Button
                  leftIcon={<Plus className="w-4 h-4" />}
                  className="w-full bg-gradient-to-r from-[#0264A5] to-[#0084FF] hover:from-[#045B9E] hover:to-[#0264A5] text-white font-bold text-xs h-9.5 rounded-xl justify-center shadow-sm"
                >
                  Add New School
                </Button>
              </Link>

              {[
                {
                  href: "/master-admin/modules",
                  label: "Manage Modules",
                  icon: LayersIcon,
                },
                {
                  href: "/master-admin/allocation",
                  label: "Allocate Modules",
                  icon: Sliders,
                },
                {
                  href: "/master-admin/plans",
                  label: "Subscription Plans",
                  icon: CreditCard,
                },
                {
                  href: "/master-admin/configuration",
                  label: "Platform Settings",
                  icon: SettingsIcon,
                },
              ].map((action) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={action.href}
                    href={action.href}
                    className="group flex items-center justify-between w-full px-3 h-9 rounded-xl border border-slate-200/80 bg-white hover:bg-blue-50/60 hover:border-blue-200 text-slate-700 hover:text-blue-700 text-xs font-semibold transition-all"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 shrink-0 transition-colors" />
                      <span className="truncate">{action.label}</span>
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-0.5 shrink-0 transition-all" />
                  </Link>
                );
              })}
            </div>
          </Card>
        </div>
      </div>

      {/* 4. BOTTOM 3 CARDS ROW (LIVE DB ONLY) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Recent Schools */}
        <div className="lg:col-span-4">
          <Card className="border border-slate-200/80 bg-white shadow-xs p-5 rounded-2xl h-full flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-blue-600" />
                  <h3 className="text-xs font-bold text-slate-900 tracking-tight">
                    Recent Registered Schools
                  </h3>
                </div>
                <Link
                  href="/master-admin/schools"
                  className="text-[11px] font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  <span>View All</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              {loading && !overview ? (
                <div className="space-y-2.5 mt-3">
                  {Array.from({ length: 3 }).map((_, idx) => (
                    <div key={idx} className="h-10 rounded-lg bg-slate-100 animate-pulse" />
                  ))}
                </div>
              ) : (overview?.recentSchools || []).length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-400">
                  No schools registered in PostgreSQL yet.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 mt-1">
                  {overview!.recentSchools.map((sch) => (
                    <div
                      key={sch.id}
                      className="py-2.5 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 pr-2">
                        <SchoolLogoAvatar
                          logoUrl={sch.logoUrl}
                          name={sch.name}
                          sizeClass="w-8 h-8"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 truncate">
                            {sch.name}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            {sch.city}, {sch.state} · {sch.schoolCode}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="px-1.5 py-0.2 rounded text-[10px] font-bold border bg-blue-50 text-blue-700 border-blue-200">
                          {sch.modulesCount} Modules
                        </span>
                        <span
                          className={`text-[10px] font-bold flex items-center gap-1 ${
                            sch.status === "ACTIVE"
                              ? "text-emerald-600"
                              : "text-amber-600"
                          }`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          {sch.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Live Module Library */}
        <div className="lg:col-span-5">
          <Card className="border border-slate-200/80 bg-white shadow-xs p-5 rounded-2xl h-full flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <LayersIcon className="w-4 h-4 text-blue-600" />
                  <h3 className="text-xs font-bold text-slate-900 tracking-tight">
                    Module Management (Database Library)
                  </h3>
                </div>
                <Link
                  href="/master-admin/modules"
                  className="text-[11px] font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  <span>Manage Modules</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              {loading && !overview ? (
                <div className="grid grid-cols-2 gap-2 mt-3">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <div key={idx} className="h-12 rounded-xl bg-slate-100 animate-pulse" />
                  ))}
                </div>
              ) : (overview?.moduleLibrary || []).length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-400">
                  No active modules found in database catalog.
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 mt-2.5 max-h-64 overflow-y-auto pr-1">
                  {overview!.moduleLibrary.map((mod) => (
                    <div
                      key={mod.id}
                      className="flex items-center justify-between p-2 rounded-xl bg-slate-50/70 border border-slate-100 hover:bg-slate-100/60 transition-colors"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-7 h-7 rounded-lg text-blue-600 bg-blue-50 flex items-center justify-center shrink-0">
                          <CheckCircle className="w-3.5 h-3.5" />
                        </div>
                        <div className="truncate">
                          <p className="font-bold text-[11px] text-slate-800 truncate leading-tight">
                            {mod.name}
                          </p>
                          <p className="text-[9.5px] font-mono text-slate-400 leading-tight">
                            {mod.version} · {mod.activeTenantsCount} schools
                          </p>
                        </div>
                      </div>
                      <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0 ml-1" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Recent Activities (Live AuditLog) */}
        <div className="lg:col-span-3">
          <Card className="border border-slate-200/80 bg-white shadow-xs p-5 rounded-2xl h-full flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-blue-600" />
                  <h3 className="text-xs font-bold text-slate-900 tracking-tight">
                    Recent Audit Activities
                  </h3>
                </div>
                <Link
                  href="/master-admin/audit"
                  className="text-[11px] font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  <span>View All</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              {loading && !overview ? (
                <div className="space-y-2.5 mt-3">
                  {Array.from({ length: 4 }).map((_, idx) => (
                    <div key={idx} className="h-10 rounded-lg bg-slate-100 animate-pulse" />
                  ))}
                </div>
              ) : (overview?.recentActivities || []).length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-400">
                  No backend audit events recorded yet.
                </div>
              ) : (
                <div className="space-y-3 mt-3 text-xs">
                  {overview!.recentActivities.slice(0, 6).map((act) => (
                    <div key={act.id} className="flex items-start gap-2.5">
                      <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-[11px] text-slate-900 leading-tight truncate">
                          {act.action}
                        </p>
                        <p className="text-[10px] text-slate-500 truncate leading-tight mt-0.5">
                          {act.schoolName} · {act.actorName}
                        </p>
                      </div>
                      <span className="text-[9.5px] text-slate-400 shrink-0 font-medium">
                        {formatTimestamp(act.createdAt)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* 5. TABS STRIP */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3 mt-2">
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto">
          {[
            {
              id: "schools",
              label: `Schools Directory (${schools.length})`,
              icon: Building2,
            },
            { id: "matrix", label: "Module Access Matrix", icon: Sliders },
            { id: "team", label: `Internal Team (${teamUsers.length})`, icon: Shield },
            { id: "audit", label: `Audit Trail (${auditLogs.length})`, icon: History },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() =>
                  setActiveTab(tab.id as "schools" | "matrix" | "team" | "audit")
                }
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <Link href="/master-admin/schools/register">
          <Button
            size="sm"
            className="text-xs h-8 bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-xs px-3"
          >
            <Plus className="w-3.5 h-3.5 mr-1" />
            Register New School
          </Button>
        </Link>
      </div>

      {/* TAB 1: SCHOOLS DIRECTORY */}
      {activeTab === "schools" && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200/90 rounded-2xl p-3 flex flex-col md:flex-row items-center justify-between gap-3 shadow-xs">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by school name, tenant code, city, or admin email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 font-medium bg-white"
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Trial">Trial</option>
                <option value="Suspended">Suspended</option>
              </select>

              <select
                value={planFilter}
                onChange={(e) => setPlanFilter(e.target.value)}
                className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 font-medium bg-white"
              >
                <option value="All">All Plans</option>
                <option value="Enterprise">Enterprise</option>
                <option value="PRO">PRO</option>
                <option value="Standard">Standard</option>
              </select>
            </div>
          </div>

          <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold text-[10px]">
                  <tr>
                    <th className="py-3 px-4">School Identity</th>
                    <th className="py-3 px-4">Tenant Code &amp; Board</th>
                    <th className="py-3 px-4">Assigned Modules</th>
                    <th className="py-3 px-4">Admin Contact</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredSchools.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-400">
                        No registered school tenants match your filter criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredSchools.map((school) => (
                      <tr
                        key={school.id}
                        className="hover:bg-slate-50/70 transition-colors"
                      >
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#00D4B2]/20 to-[#0084FF]/20 text-blue-700 font-bold flex items-center justify-center border border-blue-200/50 shrink-0 text-sm">
                              {school.name.charAt(0)}
                            </div>
                            <div>
                              <div className="font-bold text-slate-900">
                                {school.name}
                              </div>
                              <div className="text-[11px] text-slate-400">
                                {school.city}, {school.state} &bull;{" "}
                                {school.principalName}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="font-mono text-[11px] font-bold text-blue-700 bg-blue-50/80 px-2 py-0.5 rounded border border-blue-200/50 inline-block">
                            {school.schoolCode}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-1 font-medium">
                            {school.board} &bull;{" "}
                            {school.currentStudentCount} Enrolled Students
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {school.enabledModules.slice(0, 3).map((m) => (
                              <span
                                key={m}
                                className="px-1.5 py-0.2 rounded text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200"
                              >
                                {m}
                              </span>
                            ))}
                            {school.enabledModules.length > 3 && (
                              <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-slate-100 text-slate-600">
                                +{school.enabledModules.length - 3} more
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="font-mono text-[11px] text-slate-800 font-medium">
                            {school.adminUsername}
                          </div>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="text-[10px] text-slate-400 font-medium">
                              Hashed credential in DB
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyPortalInfo(school)}
                              title="Copy Portal Details"
                              className="text-slate-400 hover:text-blue-600 transition-colors"
                            >
                              {copiedId === school.id ? (
                                <span className="text-[10px] text-emerald-600 font-bold">
                                  Copied!
                                </span>
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </button>
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              school.status === "Active"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : school.status === "Trial"
                                ? "bg-amber-50 text-amber-700 border-amber-200"
                                : "bg-rose-50 text-rose-700 border-rose-200"
                            }`}
                          >
                            {school.status}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedSchoolForManage(school)}
                              className="text-xs h-7 px-2.5"
                            >
                              Manage Access
                            </Button>
                            <Link
                              href={`/portal/${encodeURIComponent(school.schoolCode)}`}
                              target="_blank"
                            >
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-xs h-7 px-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50"
                                title="Open School Portal"
                              >
                                Portal
                              </Button>
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MODULE ACCESS MATRIX */}
      {activeTab === "matrix" && (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Multi-Tenant Module Access &amp; Entitlements Matrix
              </h3>
              <p className="text-xs text-slate-500">
                Live switches: Grant or revoke any individual module for any registered school tenant.
              </p>
            </div>
            <span className="text-xs font-semibold text-slate-500 bg-slate-50 px-2 py-1 rounded-md border border-slate-200">
              {PLATFORM_MODULES.length} Platform Modules Configured
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 text-[10px] uppercase font-bold">
                <tr>
                  <th className="py-3 px-4 sticky left-0 bg-slate-50 z-10">
                    School Tenant
                  </th>
                  {PLATFORM_MODULES.map((m) => (
                    <th
                      key={m.key}
                      className="py-3 px-2.5 text-center whitespace-nowrap"
                    >
                      {m.shortCode}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {schools.length === 0 ? (
                  <tr>
                    <td
                      colSpan={PLATFORM_MODULES.length + 1}
                      className="py-10 text-center text-slate-400"
                    >
                      No schools registered yet.
                    </td>
                  </tr>
                ) : (
                  schools.map((school) => (
                    <tr key={school.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 sticky left-0 bg-white font-medium z-10">
                        <div className="font-bold text-slate-900">
                          {school.name}
                        </div>
                        <div className="font-mono text-[10px] text-blue-700 font-bold">
                          {school.schoolCode}
                        </div>
                      </td>

                      {PLATFORM_MODULES.map((m) => {
                        const isEnabled = school.enabledModules.includes(m.key);
                        return (
                          <td key={m.key} className="py-3 px-2.5 text-center">
                            <button
                              type="button"
                              onClick={() =>
                                handleToggleModuleInMatrix(school.id, m.key)
                              }
                              className={`w-6 h-6 rounded-md flex items-center justify-center mx-auto transition-all cursor-pointer ${
                                isEnabled
                                  ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200 shadow-2xs"
                                  : "bg-slate-100 text-slate-300 hover:bg-slate-200"
                              }`}
                              title={`${isEnabled ? "Revoke" : "Grant"} ${m.name} for ${school.name}`}
                            >
                              {isEnabled ? (
                                <CheckCircle2 className="w-4 h-4" />
                              ) : (
                                <Lock className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: INTERNAL TEAM (FROM DB) */}
      {activeTab === "team" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                ANVAYROBO Internal Platform Team
              </h3>
              <p className="text-xs text-slate-500">
                PostgreSQL-backed internal team members with Platform Super Admin access.
              </p>
            </div>
            <Button
              size="sm"
              onClick={() => setIsTeamModalOpen(true)}
              className="text-xs h-8"
            >
              <Plus className="w-3.5 h-3.5 mr-1" />
              Add Internal Admin
            </Button>
          </div>

          {teamUsers.length === 0 ? (
            <Card className="border border-slate-200/90 bg-white shadow-xs p-8 text-center text-xs text-slate-400">
              No additional internal admin users stored in PostgreSQL yet.
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {teamUsers.map((member) => (
                <Card
                  key={member.membershipId}
                  className="border border-slate-200/90 bg-white shadow-xs p-4"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-teal-400 text-white font-bold flex items-center justify-center text-sm shadow-xs">
                        {member.fullName
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .toUpperCase()}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 text-sm">
                          {member.fullName}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          {member.email}
                        </div>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                      {member.designation || "Super Admin"}
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: AUDIT LOG (FROM DB) */}
      {activeTab === "audit" && (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Tenant Provisioning &amp; Security Audit Stream
              </h3>
              <p className="text-xs text-slate-500">
                Immutable PostgreSQL ledger of logins, school provisioning, module changes, and password resets.
              </p>
            </div>
            <Link
              href="/master-admin/audit"
              className="text-xs font-bold text-blue-600 hover:underline"
            >
              Open Full Audit Ledger &rarr;
            </Link>
          </div>

          {auditLogs.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              No audit log entries recorded in database yet.
            </div>
          ) : (
            <div className="space-y-3">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50/60 text-xs"
                >
                  <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">
                          {log.actorName}
                        </span>
                        <span className="px-1.5 py-0.2 rounded text-[10px] font-mono font-bold bg-blue-100 text-blue-800">
                          {log.action}
                        </span>
                        <span className="font-semibold text-slate-700">
                          {log.schoolName} ({log.schoolCode})
                        </span>
                      </div>
                      <span className="text-slate-400 text-[11px]">
                        {formatTimestamp(log.createdAt)}
                      </span>
                    </div>
                    <p className="text-slate-600 mt-1 font-mono text-[11px] truncate">
                      {log.resource}: {JSON.stringify(log.details)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODALS */}
      <ManageSchoolModal
        school={selectedSchoolForManage}
        isOpen={!!selectedSchoolForManage}
        onClose={() => setSelectedSchoolForManage(null)}
        onUpdated={() => {
          void fetchAllMasterData();
        }}
      />

      <AddTeamMemberModal
        isOpen={isTeamModalOpen}
        onClose={() => setIsTeamModalOpen(false)}
        onAdded={() => {
          void fetchAllMasterData();
        }}
      />
    </div>
  );
};
