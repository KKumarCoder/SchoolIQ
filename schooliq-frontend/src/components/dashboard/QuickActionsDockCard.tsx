"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  BookOpen,
  Bus,
  CalendarCheck2,
  CalendarDays,
  Clock4,
  FileScan,
  GraduationCap,
  Grid2x2,
  IndianRupee,
  Megaphone,
  Search,
  Settings,
  ShieldCheck,
  UserPlus,
  Users,
} from "lucide-react";

interface QuickActionsDockCardProps {
  studentCount?: number;
  facultyCount?: number;
  enabledModules?: string[];
  canViewFinance?: boolean;
}

interface DockItem {
  name: string;
  cat: string;
  href: string;
  icon: React.ElementType;
  moduleKey?: string;
}

export const QuickActionsDockCard: React.FC<QuickActionsDockCardProps> = ({
  studentCount = 0,
  facultyCount = 0,
  enabledModules = [],
  canViewFinance = true,
}) => {
  const [query, setQuery] = useState("");

  const modules: DockItem[] = useMemo(() => {
    const all: DockItem[] = [
      { name: "Fee Management", cat: "Finance", href: "/finance/collection", icon: IndianRupee, moduleKey: "finance" },
      { name: "Admissions", cat: "Intake", href: "/admissions/overview", icon: UserPlus, moduleKey: "admissions" },
      { name: "Gate Pass", cat: "Security", href: "/gatepass", icon: ShieldCheck },
      { name: "Report Cards", cat: "Assessments", href: "/examination/generate-admit-card", icon: CalendarDays, moduleKey: "report-card" },
      { name: "Students", cat: `${studentCount.toLocaleString("en-IN")} Roll`, href: "/students", icon: Users },
      { name: "Faculty & Staff", cat: `${facultyCount.toLocaleString("en-IN")} Active`, href: "/staff/directory", icon: GraduationCap, moduleKey: "staff" },
      { name: "Attendance", cat: "Daily", href: "/attendance", icon: CalendarCheck2, moduleKey: "attendance" },
      { name: "OMR & Exams", cat: "Exams", href: "/examination/examinations", icon: FileScan, moduleKey: "examinations" },
      { name: "Timetable", cat: "Schedule", href: "/academics/timetable", icon: Clock4, moduleKey: "academics" },
      { name: "Transport", cat: "Fleet GPS", href: "/transport/vehicles", icon: Bus, moduleKey: "transport" },
      { name: "Library", cat: "Catalog", href: "/operations/library", icon: BookOpen, moduleKey: "operations" },
      { name: "Notice Board", cat: "Comms", href: "/communication/notices", icon: Megaphone, moduleKey: "communication" },
      { name: "Reports", cat: "Analytics", href: "/reports/attendance", icon: BarChart3, moduleKey: "reports" },
      { name: "Settings", cat: "System", href: "/settings/school-profile", icon: Settings },
    ];
    return all.filter((item) => {
      if (item.name === "Fee Management" && !canViewFinance) return false;
      if (!item.moduleKey || enabledModules.length === 0) return true;
      return enabledModules.includes(item.moduleKey);
    });
  }, [studentCount, facultyCount, enabledModules, canViewFinance]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return modules;
    return modules.filter(
      (m) => m.name.toLowerCase().includes(q) || m.cat.toLowerCase().includes(q)
    );
  }, [modules, query]);

  return (
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-700/70 dark:bg-[#112240]">
      <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1F74C9]/10 text-[#1F74C9]">
            <Grid2x2 className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-[15px] font-bold leading-tight text-[#0F294A] dark:text-white">
              Quick Actions Dock
            </h3>
            <p className="text-[11.5px] text-slate-500 dark:text-slate-400">
              {modules.length} school ERP modules at a glance
            </p>
          </div>
        </div>

        <div className="relative w-full sm:w-40">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter modules..."
            className="h-9 w-full rounded-xl border border-slate-200 bg-[#F4F7FA] pl-8 pr-3 text-[12px] text-[#0F294A] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1F74C9]/30 dark:border-slate-700 dark:bg-[#0A192F] dark:text-white"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="py-10 text-center text-[12px] text-slate-400">
          No matching modules found.
        </p>
      ) : (
        <div className="grid max-h-[340px] flex-1 grid-cols-2 content-start gap-2.5 overflow-y-auto pr-1">
          {filtered.map((m, idx) => {
            const Icon = m.icon;
            const badgeStyle =
              idx % 2 === 0
                ? "bg-[#1F74C9]/10 text-[#1F74C9]"
                : "bg-[#0FA990]/10 text-[#0FA990]";
            return (
              <Link
                key={m.name}
                href={m.href}
                className="group flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-[#F4F7FA] p-2.5 text-left transition-all hover:border-[#1F74C9]/50 hover:bg-white dark:border-slate-700/80 dark:bg-[#0A192F] dark:hover:bg-slate-800"
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-transform group-hover:scale-105 ${badgeStyle}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[12px] font-bold leading-tight text-[#0F294A] dark:text-white">
                    {m.name}
                  </span>
                  <span className="mt-0.5 block truncate text-[10px] font-medium text-slate-400">
                    {m.cat}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};
