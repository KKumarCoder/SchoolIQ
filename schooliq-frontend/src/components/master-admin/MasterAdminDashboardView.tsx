"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  Building2,
  Shield,
  CheckCircle2,
  Layers,
  Users,
  Search,
  Plus,
  ExternalLink,
  Copy,
  Sliders,
  Lock,
  GraduationCap,
  ScanLine,
  History,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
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
import { SchoolRegistrationModal } from "./SchoolRegistrationModal";
import { ManageSchoolModal } from "./ManageSchoolModal";
import { AddTeamMemberModal } from "./AddTeamMemberModal";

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
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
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

  // Platform KPIs
  const stats = useMemo(() => {
    const totalSchools = schools.length;
    const activeSchools = schools.filter((s) => s.status === "Active").length;
    const totalStudents = schools.reduce((acc, s) => acc + (s.currentStudentCount || 0), 0);
    const totalCapacity = schools.reduce((acc, s) => acc + (s.studentCapacity || 0), 0);
    return { totalSchools, activeSchools, totalStudents, totalCapacity };
  }, [schools]);

  const handleCopyCredentials = (s: SchoolTenant) => {
    const text = `SchoolIQ Login:\nSchool: ${s.name}\nSchool Code: ${s.schoolCode}\nLogin URL: http://localhost:3000/login\nUsername: ${s.adminUsername}\nPassword: ${s.adminPasswordPreview}`;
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
    <div className="min-h-screen bg-[#F4F7FC] text-slate-800 pb-16">
      {/* MASTER TOP BANNER */}
      <div className="bg-[#081B4B] text-white border-b border-blue-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-500 to-teal-400 flex items-center justify-center shadow-lg shadow-blue-500/20 font-black text-white text-xl">
                SIQ
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-bold tracking-tight text-white">
                    SchoolIQ Master Console
                  </h1>
                  <span className="px-2 py-0.5 text-[10px] font-black uppercase tracking-wider rounded bg-teal-500/20 text-teal-300 border border-teal-500/30">
                    ANVAYROBO Super Admin
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  Multi-tenant SaaS administration, school onboarding, selective module provisioning & internal team RBAC.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link href="/login" target="_blank">
                <Button
                  variant="outline"
                  size="sm"
                  className="bg-white/10 hover:bg-white/20 text-white border-white/20 text-xs shadow-none"
                >
                  <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
                  Test School Login (/login)
                </Button>
              </Link>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsTeamModalOpen(true)}
                className="bg-white/10 hover:bg-white/20 text-white border-white/20 text-xs shadow-none"
              >
                <Users className="w-3.5 h-3.5 mr-1.5" />
                + Add Team Member
              </Button>

              <Button
                size="sm"
                onClick={() => setIsRegisterModalOpen(true)}
                className="bg-gradient-to-r from-blue-600 to-teal-500 hover:from-blue-500 hover:to-teal-400 text-white font-bold text-xs shadow-md"
              >
                <Plus className="w-4 h-4 mr-1" />
                Register New School
              </Button>
            </div>
          </div>

          {/* Sub Navigation Tabs */}
          <div className="flex items-center gap-4 mt-6 border-t border-slate-700/60 pt-3 text-xs font-semibold overflow-x-auto">
            {[
              { id: "schools", label: `Schools Directory (${schools.length})`, icon: Building2 },
              { id: "matrix", label: "Module Access Matrix", icon: Sliders },
              { id: "team", label: `Internal Team (${teamMembers.length})`, icon: Shield },
              { id: "audit", label: `Provisioning Audit Log (${auditLogs.length})`, icon: History },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as "schools" | "matrix" | "team" | "audit")}
                  className={`flex items-center gap-2 pb-2 transition-all border-b-2 whitespace-nowrap ${
                    isActive
                      ? "border-teal-400 text-teal-300 font-bold"
                      : "border-transparent text-slate-300 hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 space-y-6">
        {/* KPI CARDS */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="border border-slate-200/80 bg-white shadow-xs p-4">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Registered Schools
              </span>
              <Building2 className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-2">
              {stats.totalSchools}
            </div>
            <div className="text-[11px] text-emerald-600 font-medium mt-0.5 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 inline" />
              <span>{stats.activeSchools} active licensed tenants</span>
            </div>
          </Card>

          <Card className="border border-slate-200/80 bg-white shadow-xs p-4">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Active Student Body
              </span>
              <GraduationCap className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-2">
              {stats.totalStudents.toLocaleString()}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Capacity: {stats.totalCapacity.toLocaleString()} enrolled
            </div>
          </Card>

          <Card className="border border-slate-200/80 bg-white shadow-xs p-4">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Core Modules Suite
              </span>
              <Layers className="w-4 h-4 text-teal-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-2">
              {PLATFORM_MODULES.length} Modules
            </div>
            <div className="text-[11px] text-teal-600 font-medium mt-0.5">
              Admissions to Attendance to Fees
            </div>
          </Card>

          <Card className="border border-slate-200/80 bg-white shadow-xs p-4">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Biometric Endpoints
              </span>
              <ScanLine className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-2">
              Posiflow + Face
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              T-6900 USB & Realtime Pro 304 Mini
            </div>
          </Card>
        </div>

        {/* TAB 1: SCHOOLS DIRECTORY */}
        {activeTab === "schools" && (
          <div className="space-y-4">
            {/* Filter Bar */}
            <div className="bg-white border border-slate-200 rounded-xl p-3 flex flex-col md:flex-row items-center justify-between gap-3 shadow-xs">
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by school name, tenant code (e.g. ANVAYROBO-01), city, or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                />
              </div>

              <div className="flex items-center gap-2 w-full md:w-auto">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="text-xs border border-slate-200 rounded-lg px-2.5 py-2 font-medium bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="All">All Statuses</option>
                  <option value="Active">Active</option>
                  <option value="Trial">Trial</option>
                  <option value="Suspended">Suspended</option>
                </select>

                <select
                  value={planFilter}
                  onChange={(e) => setPlanFilter(e.target.value)}
                  className="text-xs border border-slate-200 rounded-lg px-2.5 py-2 font-medium bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="All">All Plans</option>
                  <option value="Enterprise">Enterprise</option>
                  <option value="Standard">Standard</option>
                  <option value="Starter">Starter</option>
                </select>

                <Button
                  size="sm"
                  onClick={() => setIsRegisterModalOpen(true)}
                  className="text-xs shrink-0"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" />
                  New School
                </Button>
              </div>
            </div>

            {/* School Directory Table */}
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold text-[10px]">
                    <tr>
                      <th className="py-3 px-4">School / Tenant Identity</th>
                      <th className="py-3 px-4">Affiliation & Campus</th>
                      <th className="py-3 px-4">Plan & Capacity</th>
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
                          {/* Name & Tenant Code */}
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2.5">
                              <div className="w-9 h-9 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 font-bold flex items-center justify-center shrink-0">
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

                          {/* Board & Campus */}
                          <td className="py-3.5 px-4 text-slate-600">
                            <div className="font-semibold text-slate-800">{school.board}</div>
                            <div className="text-[11px] text-slate-400">
                              {school.city}, {school.state}
                            </div>
                          </td>

                          {/* Plan & Capacity */}
                          <td className="py-3.5 px-4">
                            <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                              {school.plan}
                            </span>
                            <div className="text-[11px] text-slate-500 mt-1">
                              {school.currentStudentCount} / {school.studentCapacity} Enrolled
                            </div>
                          </td>

                          {/* Active Modules */}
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

                          {/* Admin Credentials */}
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

                          {/* Status */}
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

                          {/* Actions */}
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
                              <Link href="/login">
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

        {/* TAB 2: MODULE ACCESS MATRIX */}
        {activeTab === "matrix" && (
          <div className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Multi-Tenant Module Access & Entitlements Matrix
                  </h3>
                  <p className="text-xs text-slate-500">
                    Live switches: Grant or revoke any individual module for any registered school tenant.
                  </p>
                </div>
                <div className="text-xs text-slate-400">
                  Click any checkbox below to instantly update live access.
                </div>
              </div>

              <div className="overflow-x-auto mt-4">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 text-[10px] uppercase font-bold">
                    <tr>
                      <th className="py-3 px-4 sticky left-0 bg-slate-50 z-10">School Tenant</th>
                      {PLATFORM_MODULES.map((m) => (
                        <th key={m.key} className="py-3 px-3 text-center whitespace-nowrap">
                          {m.name.split(" ")[0]}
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
                            <td key={m.key} className="py-3 px-3 text-center">
                              <button
                                type="button"
                                onClick={() => handleToggleModuleInMatrix(school.id, m.key)}
                                className={`w-6 h-6 rounded-md flex items-center justify-center mx-auto transition-all ${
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
          </div>
        )}

        {/* TAB 3: INTERNAL TEAM */}
        {activeTab === "team" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  ANVAYROBO Internal Master Administration Team
                </h3>
                <p className="text-xs text-slate-500">
                  Team members authorized to onboard schools, support principals, and configure tenant settings.
                </p>
              </div>
              <Button size="sm" onClick={() => setIsTeamModalOpen(true)} className="text-xs">
                <Plus className="w-3.5 h-3.5 mr-1" />
                Invite Team Member
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {teamMembers.map((member) => (
                <Card key={member.id} className="border border-slate-200 bg-white shadow-xs p-4">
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
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Tenant Provisioning & Access Audit Stream
              </h3>
              <p className="text-xs text-slate-500">
                Immutable record of all school creations, module entitlement changes, and security actions.
              </p>
            </div>

            <div className="space-y-3">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start gap-3 p-3 rounded-lg border border-slate-100 bg-slate-50/50 text-xs"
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
      </div>

      {/* MODALS */}
      <SchoolRegistrationModal
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
        onSchoolRegistered={() => {
          refreshData();
        }}
      />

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
