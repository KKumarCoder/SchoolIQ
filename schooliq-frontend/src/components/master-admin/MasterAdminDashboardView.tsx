"use client";

import React, { useState, useMemo, useEffect } from "react";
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
  ChevronDown,
  Building,
  CreditCard,
  IndianRupee,
  Layers as LayersIcon,
  ArrowRight,
  MoreVertical,
  CheckCircle,
  HelpCircle,
  Clock,
  Settings as SettingsIcon,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getAppBaseUrl } from "@/lib/utils";
import {
  SchoolTenant,
  PLATFORM_MODULES,
  ModuleKey,
  MasterTeamMember,
  ProvisioningAuditLog,
} from "@/types/masterAdmin";
import {
  getMasterSchools,
  getMasterTeamMembers,
  getAuditLogs,
  updateSchoolModules,
} from "@/services/masterAdminStore";
import { ManageSchoolModal } from "./ManageSchoolModal";
import { AddTeamMemberModal } from "./AddTeamMemberModal";
import {
  PlatformUsageChart,
  SchoolsByPlanChart,
} from "./charts/MasterAdminCharts";

export const MasterAdminDashboardView: React.FC = () => {
  const [schools, setSchools] = useState<SchoolTenant[]>(() => {
    return typeof window !== "undefined" ? getMasterSchools() : [];
  });
  const [teamMembers, setTeamMembers] = useState<MasterTeamMember[]>(() => {
    return typeof window !== "undefined" ? getMasterTeamMembers() : [];
  });
  const [auditLogs, setAuditLogs] = useState<ProvisioningAuditLog[]>(() => {
    return typeof window !== "undefined" ? getAuditLogs() : [];
  });

  // Navigation tab
  const [activeTab, setActiveTab] = useState<
    "schools" | "matrix" | "team" | "audit"
  >("schools");

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [planFilter, setPlanFilter] = useState<string>("All");

  // Modals
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [selectedSchoolForManage, setSelectedSchoolForManage] = useState<SchoolTenant | null>(null);

  // Copied indicator
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const refreshData = () => {
    setSchools(getMasterSchools());
    setTeamMembers(getMasterTeamMembers());
    setAuditLogs(getAuditLogs());
  };

  useEffect(() => {
    const handleUpdate = () => refreshData();
    window.addEventListener("schooliq_tenants_updated", handleUpdate);
    window.addEventListener("schooliq_team_updated", handleUpdate);
    return () => {
      window.removeEventListener("schooliq_tenants_updated", handleUpdate);
      window.removeEventListener("schooliq_team_updated", handleUpdate);
    };
  }, []);

  // Filtered Schools
  const filteredSchools = useMemo(() => {
    return schools.filter((s) => {
      const matchesSearch =
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.schoolCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.adminUsername.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = statusFilter === "All" || s.status === statusFilter;
      const matchesPlan = planFilter === "All" || s.plan === planFilter;

      return matchesSearch && matchesStatus && matchesPlan;
    });
  }, [schools, searchQuery, statusFilter, planFilter]);

  const handleCopyCredentials = (s: SchoolTenant) => {
    const text = `*Official SchoolIQ ERP Credentials:*\n🏫 School: ${s.name}\n🔑 School Code: ${s.schoolCode}\n🌐 Portal Login URL: ${getAppBaseUrl()}/portal/${encodeURIComponent(s.schoolCode)}\n👤 Username: ${s.adminUsername}\n🔒 Password: ${s.adminPasswordPreview}\n📦 Active Modules: ${s.enabledModules.length} Modules`;
    navigator.clipboard.writeText(text);
    setCopiedId(s.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleToggleModuleInMatrix = (schoolId: string, modKey: ModuleKey) => {
    const target = schools.find((s) => s.id === schoolId);
    if (!target) return;

    const currentModules = target.enabledModules;
    const nextModules = currentModules.includes(modKey)
      ? currentModules.filter((m) => m !== modKey)
      : [...currentModules, modKey];

    updateSchoolModules(schoolId, nextModules);
    refreshData();
  };

  return (
    <div className="space-y-5 pb-16">
      {/* 1. TOP GREETING HEADER (APPROVED DESIGN FROM SCREENSHOT) */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Welcome back, Amit Kumar 👋
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Manage schools, modules, subscriptions and the entire ANVAYROBO platform from one place.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-slate-200/80 text-xs font-semibold text-slate-700 shadow-2xs">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span>Thu, 05 Nov 2026</span>
          </div>

          <button className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-xs shadow-md shadow-blue-500/20 cursor-pointer">
            <span>Platform Overview</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 2. 5 METRIC KPI CARDS (MATCHING APPROVED SCREENSHOT) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {/* Total Schools */}
        <Card className="border border-slate-200/80 bg-white shadow-xs p-4 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">Total Schools</p>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-slate-900">142</span>
              <span className="text-[11px] font-bold text-emerald-600">↑ +12%</span>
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
              <span className="text-2xl font-black text-slate-900">13</span>
              <span className="text-[11px] font-bold text-emerald-600">↑ +0</span>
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
              <span className="text-2xl font-black text-slate-900">38,420</span>
              <span className="text-[11px] font-bold text-emerald-600">↑ +18%</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-200/60 text-purple-600 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
        </Card>

        {/* Platform Revenue */}
        <Card className="border border-slate-200/80 bg-white shadow-xs p-4 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">Platform Revenue</p>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-slate-900">₹24,80,000</span>
              <span className="text-[11px] font-bold text-emerald-600">↑ +32%</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200/60 text-amber-600 flex items-center justify-center shrink-0">
            <IndianRupee className="w-5 h-5" />
          </div>
        </Card>

        {/* Active Subscriptions */}
        <Card className="border border-slate-200/80 bg-white shadow-xs p-4 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">Active Subscriptions</p>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-slate-900">116</span>
              <span className="text-[11px] font-bold text-emerald-600">↑ +14%</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-pink-50 border border-pink-200/60 text-pink-600 flex items-center justify-center shrink-0">
            <CreditCard className="w-5 h-5" />
          </div>
        </Card>
      </div>

      {/* 3. CHARTS & QUICK ACTIONS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Platform Usage Overview Chart (5 cols) */}
        <div className="lg:col-span-5">
          <PlatformUsageChart />
        </div>

        {/* Schools by Plan Donut Chart (4 cols) */}
        <div className="lg:col-span-4">
          <SchoolsByPlanChart />
        </div>

        {/* Quick Actions (3 cols) */}
        <div className="lg:col-span-3">
          <Card className="border border-slate-200/80 bg-white shadow-xs p-5 rounded-2xl h-full flex flex-col justify-between">
            <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
              <span className="text-blue-600 font-bold">⚡</span>
              <h3 className="text-xs font-bold text-slate-900 tracking-tight">Quick Actions</h3>
            </div>

            <div className="space-y-2 py-2">
              <Link href="/master-admin/schools/register" className="block">
                <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs h-9 justify-center shadow-xs">
                  <Plus className="w-4 h-4 mr-1.5" />
                  Add New School
                </Button>
              </Link>
              <Link href="/master-admin/modules" className="block">
                <Button variant="outline" className="w-full text-slate-700 hover:text-blue-700 hover:bg-blue-50/50 font-semibold text-xs h-8.5 justify-start">
                  <LayersIcon className="w-3.5 h-3.5 mr-2 text-slate-400" />
                  Manage Modules
                </Button>
              </Link>
              <Link href="/master-admin/allocation" className="block">
                <Button variant="outline" className="w-full text-slate-700 hover:text-blue-700 hover:bg-blue-50/50 font-semibold text-xs h-8.5 justify-start">
                  <Sliders className="w-3.5 h-3.5 mr-2 text-slate-400" />
                  Allocate Modules
                </Button>
              </Link>
              <Link href="/master-admin/plans" className="block">
                <Button variant="outline" className="w-full text-slate-700 hover:text-blue-700 hover:bg-blue-50/50 font-semibold text-xs h-8.5 justify-start">
                  <CreditCard className="w-3.5 h-3.5 mr-2 text-slate-400" />
                  Create Plan
                </Button>
              </Link>
              <Link href="/master-admin/configuration" className="block">
                <Button variant="outline" className="w-full text-slate-700 hover:text-blue-700 hover:bg-blue-50/50 font-semibold text-xs h-8.5 justify-start">
                  <SettingsIcon className="w-3.5 h-3.5 mr-2 text-slate-400" />
                  Platform Settings
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>

      {/* 4. BOTTOM 3 CARDS ROW (RECENT SCHOOLS, MODULE LIBRARY, RECENT ACTIVITIES) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Recent Schools (4 cols) */}
        <div className="lg:col-span-4">
          <Card className="border border-slate-200/80 bg-white shadow-xs p-5 rounded-2xl h-full flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-blue-600" />
                  <h3 className="text-xs font-bold text-slate-900 tracking-tight">Recent Schools</h3>
                </div>
                <Link
                  href="/master-admin/schools"
                  className="text-[11px] font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  <span>View All</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              <div className="divide-y divide-slate-100 mt-1">
                {[
                  { name: "Lloyd Institute of Technology", city: "Greater Noida, UP", plan: "Enterprise", modules: "12 Modules", status: "Active", planColor: "bg-purple-50 text-purple-700 border-purple-200" },
                  { name: "St. Xavier's Public School", city: "Jodhpur, Rajasthan", plan: "Pro", modules: "10 Modules", status: "Active", planColor: "bg-blue-50 text-blue-700 border-blue-200" },
                  { name: "Rajasthan Public School", city: "Jaipur, Rajasthan", plan: "Basic", modules: "8 Modules", status: "Active", planColor: "bg-emerald-50 text-emerald-700 border-emerald-200" },
                  { name: "Green Valley International", city: "Udaipur, Rajasthan", plan: "Pro", modules: "11 Modules", status: "Active", planColor: "bg-blue-50 text-blue-700 border-blue-200" },
                  { name: "Bharat Vidya Mandir", city: "Bikaner, Rajasthan", plan: "Free", modules: "5 Modules", status: "Trial (7 Days)", planColor: "bg-slate-100 text-slate-600 border-slate-200" },
                ].map((sch, i) => (
                  <div key={i} className="py-2.5 flex items-center justify-between text-xs">
                    <div className="min-w-0 pr-2">
                      <p className="font-bold text-slate-900 truncate">{sch.name}</p>
                      <p className="text-[10px] text-slate-400">{sch.city}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold border ${sch.planColor}`}>
                        {sch.plan}
                      </span>
                      <span className="text-[10px] text-slate-400 hidden sm:inline">{sch.modules}</span>
                      <span className={`text-[10px] font-bold flex items-center gap-1 ${sch.status.startsWith("Trial") ? "text-amber-600" : "text-emerald-600"}`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        {sch.status}
                      </span>
                      <MoreVertical className="w-3.5 h-3.5 text-slate-300" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>

        {/* Module Management (Platform Library) (5 cols) */}
        <div className="lg:col-span-5">
          <Card className="border border-slate-200/80 bg-white shadow-xs p-5 rounded-2xl h-full flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <LayersIcon className="w-4 h-4 text-blue-600" />
                  <h3 className="text-xs font-bold text-slate-900 tracking-tight">
                    Module Management (Platform Library)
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

              {/* 12 Modules Grid from Screenshot */}
              <div className="grid grid-cols-2 gap-2 mt-2.5">
                {[
                  { name: "Admission CRM", ver: "v2.1.0", icon: "UserPlus", color: "text-blue-600 bg-blue-50" },
                  { name: "Student Management", ver: "v2.1.0", icon: "Users", color: "text-emerald-600 bg-emerald-50" },
                  { name: "Academics", ver: "v2.0.5", icon: "GraduationCap", color: "text-indigo-600 bg-indigo-50" },
                  { name: "Attendance", ver: "v2.2.0", icon: "Clock", color: "text-amber-600 bg-amber-50" },
                  { name: "Finance & Fees", ver: "v2.1.0", icon: "IndianRupee", color: "text-yellow-600 bg-yellow-50" },
                  { name: "Examination", ver: "v2.1.0", icon: "FileCheck", color: "text-cyan-600 bg-cyan-50" },
                  { name: "Staff & HR", ver: "v2.0.8", icon: "Briefcase", color: "text-purple-600 bg-purple-50" },
                  { name: "Transport", ver: "v2.0.5", icon: "Bus", color: "text-sky-600 bg-sky-50" },
                  { name: "Library", ver: "v2.0.4", icon: "BookOpen", color: "text-teal-600 bg-teal-50" },
                  { name: "Communication", ver: "v2.1.0", icon: "MessageSquare", color: "text-blue-600 bg-blue-50" },
                  { name: "AI Intelligence", ver: "v2.1.2", icon: "Cpu", color: "text-purple-600 bg-purple-50" },
                  { name: "Operations", ver: "v2.0.3", icon: "Building2", color: "text-amber-600 bg-amber-50" },
                ].map((mod, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-2 rounded-xl bg-slate-50/70 border border-slate-100 hover:bg-slate-100/60 transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className={`w-7 h-7 rounded-lg ${mod.color} flex items-center justify-center shrink-0`}>
                        <CheckCircle className="w-3.5 h-3.5" />
                      </div>
                      <div className="truncate">
                        <p className="font-bold text-[11px] text-slate-800 truncate leading-tight">
                          {mod.name}
                        </p>
                        <p className="text-[9.5px] font-mono text-slate-400 leading-tight">
                          {mod.ver}
                        </p>
                      </div>
                    </div>
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0 ml-1" />
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>

        {/* Recent Activities (3 cols) */}
        <div className="lg:col-span-3">
          <Card className="border border-slate-200/80 bg-white shadow-xs p-5 rounded-2xl h-full flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-blue-600" />
                  <h3 className="text-xs font-bold text-slate-900 tracking-tight">Recent Activities</h3>
                </div>
                <Link
                  href="/master-admin/audit"
                  className="text-[11px] font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  <span>View All</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              <div className="space-y-3.5 mt-3 text-xs">
                {[
                  { title: "New school registered", sub: "Green Valley International", time: "10 min ago", icon: Building2, color: "text-emerald-600 bg-emerald-50" },
                  { title: "Module assigned", sub: "Attendance, Finance, Examination", time: "25 min ago", icon: LayersIcon, color: "text-blue-600 bg-blue-50" },
                  { title: "Subscription activated", sub: "Lloyd Institute of Technology - Enterprise", time: "42 min ago", icon: CreditCard, color: "text-purple-600 bg-purple-50" },
                  { title: "Support ticket resolved", sub: "#TK-7842 - Login Issue", time: "1 hour ago", icon: HelpCircle, color: "text-teal-600 bg-teal-50" },
                  { title: "New user created", sub: "admin@rpsjodhpur.edu.in", time: "2 hours ago", icon: Users, color: "text-indigo-600 bg-indigo-50" },
                ].map((act, i) => {
                  const Icon = act.icon;
                  return (
                    <div key={i} className="flex items-start gap-2.5">
                      <div className={`w-7 h-7 rounded-lg ${act.color} flex items-center justify-center shrink-0 mt-0.5`}>
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-[11.5px] text-slate-900 leading-tight">{act.title}</p>
                        <p className="text-[10px] text-slate-500 truncate leading-tight mt-0.5">{act.sub}</p>
                      </div>
                      <span className="text-[9.5px] text-slate-400 shrink-0 font-medium">{act.time}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* 5. TABS STRIP (PRESERVING EXISTING INTERACTIVE TABS) */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3 mt-2">
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto">
          {[
            { id: "schools", label: `Schools Directory (${schools.length})`, icon: Building2 },
            { id: "matrix", label: "Module Access Matrix", icon: Sliders },
            { id: "team", label: `Internal Team (${teamMembers.length})`, icon: Shield },
            { id: "audit", label: `Audit Trail (${auditLogs.length})`, icon: History },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as "schools" | "matrix" | "team" | "audit")}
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
          <Button size="sm" className="text-xs h-8 bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-xs px-3">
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
                placeholder="Search by school name, tenant code (e.g. ANVAYROBO-01), city, or email..."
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
                <option value="Standard">Standard</option>
                <option value="Starter">Starter</option>
              </select>
            </div>
          </div>

          <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold text-[10px]">
                  <tr>
                    <th className="py-3 px-4">School / Tenant Identity</th>
                    <th className="py-3 px-4">Affiliation &amp; Campus</th>
                    <th className="py-3 px-4">Plan &amp; Capacity</th>
                    <th className="py-3 px-4">Active Modules</th>
                    <th className="py-3 px-4">Admin Login Credentials</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredSchools.map((school) => {
                    return (
                      <tr key={school.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 font-bold flex items-center justify-center shrink-0">
                              <Building2 className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="font-bold text-slate-900 text-xs">
                                {school.name}
                              </div>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="font-mono text-[10px] font-bold text-blue-700 bg-blue-50 px-1.5 py-0.2 rounded border border-blue-200">
                                  {school.schoolCode}
                                </span>
                                {school.udiseNumber && (
                                  <span className="text-[10px] text-slate-400">
                                    UDISE: {school.udiseNumber}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 text-slate-600">
                          <div className="font-semibold text-slate-800">{school.board}</div>
                          <div className="text-[11px] text-slate-400">
                            {school.city}, {school.state}
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                            {school.plan}
                          </span>
                          <div className="text-[11px] text-slate-500 mt-1">
                            {school.currentStudentCount} / {school.studentCapacity} Enrolled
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
                            <span className="font-mono text-[10px] font-bold text-amber-700 bg-amber-50 px-1 py-0.2 rounded border border-amber-200">
                              {school.adminPasswordPreview}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyCredentials(school)}
                              title="Copy Login Credentials"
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
                                title="Test Login as this School"
                              >
                                Login
                              </Button>
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MODULE ACCESS MATRIX (ALL 12 MODULES) */}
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
                  <th className="py-3 px-4 sticky left-0 bg-slate-50 z-10">School Tenant</th>
                  {PLATFORM_MODULES.map((m) => (
                    <th key={m.key} className="py-3 px-2.5 text-center whitespace-nowrap">
                      {m.shortCode}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {schools.map((school) => (
                  <tr key={school.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 sticky left-0 bg-white font-medium z-10">
                      <div className="font-bold text-slate-900">{school.name}</div>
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
                            onClick={() => handleToggleModuleInMatrix(school.id, m.key)}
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
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: INTERNAL TEAM */}
      {activeTab === "team" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                ANVAYROBO Internal Platform Team
              </h3>
              <p className="text-xs text-slate-500">
                Internal team authorized to onboard schools, support principals, and configure tenant settings.
              </p>
            </div>
            <Button size="sm" onClick={() => setIsTeamModalOpen(true)} className="text-xs h-8">
              <Plus className="w-3.5 h-3.5 mr-1" />
              Invite Team Member
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {teamMembers.map((member) => (
              <Card key={member.id} className="border border-slate-200/90 bg-white shadow-xs p-4">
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
                      <div className="font-bold text-slate-900 text-sm">{member.fullName}</div>
                      <div className="text-[11px] text-slate-400 font-mono">{member.email}</div>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      member.role === "Super_Admin"
                        ? "bg-purple-50 text-purple-700 border border-purple-200"
                        : "bg-blue-50 text-blue-700 border border-blue-200"
                    }`}
                  >
                    {member.role.replace("_", " ")}
                  </span>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <div>
                    Assigned: <span className="font-bold text-slate-700">{member.assignedSchoolsCount} schools</span>
                  </div>
                  <div>
                    Last active: <span className="text-slate-600">{member.lastLogin}</span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: AUDIT LOG */}
      {activeTab === "audit" && (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Tenant Provisioning &amp; Access Audit Stream
            </h3>
            <p className="text-xs text-slate-500">
              Immutable record of all school creations, module entitlement changes, and security actions.
            </p>
          </div>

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
                      <span className="font-bold text-slate-900">{log.actorName}</span>
                      <span className="px-1.5 py-0.2 rounded text-[10px] font-mono font-bold bg-blue-100 text-blue-800">
                        {log.action}
                      </span>
                      <span className="font-semibold text-slate-700">
                        {log.schoolName} ({log.schoolCode})
                      </span>
                    </div>
                    <span className="text-slate-400 text-[11px]">{log.timestamp}</span>
                  </div>
                  <p className="text-slate-600 mt-1">{log.details}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODALS */}
      <ManageSchoolModal
        school={selectedSchoolForManage}
        isOpen={!!selectedSchoolForManage}
        onClose={() => setSelectedSchoolForManage(null)}
        onUpdated={() => {
          refreshData();
        }}
      />

      <AddTeamMemberModal
        isOpen={isTeamModalOpen}
        onClose={() => setIsTeamModalOpen(false)}
        onAdded={() => {
          refreshData();
        }}
      />
    </div>
  );
};
