"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  BookOpen,
  CalendarDays,
  Sparkles,
  BookMarked,
  Sliders,
  Users,
  GraduationCap,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AcademicsNavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  badge?: string | number;
  badgeVariant?: "default" | "teal" | "warning";
  exact?: boolean;
}

const navItems: AcademicsNavItem[] = [
  {
    label: "Command Center",
    href: "/academics",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    label: "Classes & Sections",
    href: "/academics/classes",
    icon: Building2,
    badge: "14 Gr.",
  },
  {
    label: "Subjects & Curriculum",
    href: "/academics/curriculum",
    icon: BookOpen,
    badge: 28,
  },
  {
    label: "Timetable Builder",
    href: "/academics/timetable",
    icon: CalendarDays,
    badge: "Builder",
    badgeVariant: "teal",
  },
  {
    label: "Lesson Planning",
    href: "/academics/lesson-planning",
    icon: Sparkles,
    badge: "AI Ready",
    badgeVariant: "teal",
  },
  {
    label: "Homework & Assignments",
    href: "/academics/homework",
    icon: BookMarked,
    badge: 3,
    badgeVariant: "warning",
  },
  {
    label: "Academic Config",
    href: "/academics/configuration",
    icon: Sliders,
  },
  {
    label: "Students (SIS)",
    href: "/academics/students",
    icon: Users,
    badge: 1420,
  },
  {
    label: "Faculty (Staff)",
    href: "/academics/teachers",
    icon: GraduationCap,
    badge: 98,
  },
];

export const AcademicsNav: React.FC = () => {
  const pathname = usePathname();

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-200/80 mb-6 scrollbar-none">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = item.exact
          ? pathname === item.href
          : pathname === item.href || (item.href !== "/academics" && pathname?.startsWith(item.href));

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all shrink-0 select-none",
              isActive
                ? "bg-electric-blue text-white shadow-xs font-bold"
                : "text-slate-600 hover:text-deep-navy hover:bg-slate-100/80"
            )}
          >
            <Icon className={cn("h-3.5 w-3.5", isActive ? "text-white" : "text-slate-500")} />
            <span>{item.label}</span>
            {item.badge !== undefined && (
              <span
                className={cn(
                  "px-1.5 py-0.2 rounded-full text-[10px] font-bold tracking-tight",
                  isActive
                    ? "bg-white/20 text-white"
                    : item.badgeVariant === "teal"
                    ? "bg-teal-50 text-[#00BFA6] border border-teal-200"
                    : item.badgeVariant === "warning"
                    ? "bg-amber-50 text-amber-700 border border-amber-200"
                    : "bg-slate-100 text-slate-600 border border-slate-200"
                )}
              >
                {item.badge}
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );
};

