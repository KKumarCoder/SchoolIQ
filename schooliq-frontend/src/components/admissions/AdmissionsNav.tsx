"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  HelpCircle,
  FileSpreadsheet,
  Clock,
  Kanban,
  FileCheck2,
  UserCheck,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AdmissionsNavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  badge?: string | number;
  badgeVariant?: "default" | "teal" | "warning";
}

const navItems: AdmissionsNavItem[] = [
  {
    label: "Overview",
    href: "/admissions/overview",
    icon: BarChart3,
  },
  {
    label: "Enquiries",
    href: "/admissions/enquiries",
    icon: HelpCircle,
    badge: 42,
    badgeVariant: "teal",
  },
  {
    label: "Follow-ups",
    href: "/admissions/follow-ups",
    icon: Clock,
    badge: 19,
    badgeVariant: "warning",
  },
  {
    label: "Applications",
    href: "/admissions/applications",
    icon: FileSpreadsheet,
    badge: 186,
    badgeVariant: "default",
  },
  {
    label: "Pipeline",
    href: "/admissions/pipeline",
    icon: Kanban,
  },
  {
    label: "Document Verification",
    href: "/admissions/document-verification",
    icon: FileCheck2,
    badge: 18,
    badgeVariant: "warning",
  },
  {
    label: "Confirmed Admissions",
    href: "/admissions/admissions",
    icon: UserCheck,
    badge: 78,
    badgeVariant: "teal",
  },
  {
    label: "Reports",
    href: "/admissions/reports",
    icon: TrendingUp,
  },
];

export const AdmissionsNav: React.FC<{ className?: string }> = ({ className }) => {
  const pathname = usePathname();

  return (
    <div
      className={cn(
        "w-full overflow-x-auto pb-1 mb-6 border-b border-slate-200/80 bg-white/60 p-1.5 rounded-2xl shadow-2xs backdrop-blur-xs",
        className
      )}
    >
      <nav className="flex items-center gap-1.5 min-w-max">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            (item.href === "/admissions/overview" && pathname === "/admissions") ||
            (item.href === "/admissions/admissions" &&
              pathname === "/admissions/confirmed-admissions");

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-150 select-none",
                isActive
                  ? "bg-[#081B4B] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0 transition-colors",
                  isActive ? "text-[#00BFA6]" : "text-slate-400"
                )}
              />
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-bold leading-none tracking-tight",
                    isActive
                      ? "bg-white/20 text-white"
                      : item.badgeVariant === "teal"
                      ? "bg-teal-50 text-[#00BFA6] border border-teal-200/50"
                      : item.badgeVariant === "warning"
                      ? "bg-amber-50 text-amber-700 border border-amber-200/50"
                      : "bg-slate-100 text-slate-600 border border-slate-200/60"
                  )}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

