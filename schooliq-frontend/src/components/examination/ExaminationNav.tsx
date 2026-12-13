"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileCheck2, Database, Sparkles, QrCode, ScanLine, Award, Users, Upload } from "lucide-react";
import { cn } from "@/lib/utils";
import { getActiveAuthSession } from "@/services/masterAdminStore";

const NAV_ITEMS = [
  {
    label: "Examinations",
    href: "/examination/examinations",
    icon: FileCheck2,
  },
  {
    label: "Paper Designer Studio",
    href: "/examination/paper-designer",
    icon: Sparkles,
  },
  {
    label: "OMR Sheet Generator",
    href: "/examination/omr-generator",
    icon: QrCode,
  },
  {
    label: "OMR Scanner",
    href: "/examination/omr-scanner",
    icon: ScanLine,
  },
  {
    label: "Published Results",
    href: "/examination/results",
    icon: Award,
  },
  {
    label: "Teacher Duties",
    href: "/examination/omr-duties",
    icon: Users,
  },
  {
    label: "Teacher Upload",
    href: "/examination/omr-upload",
    icon: Upload,
  },
  {
    label: "Question Bank",
    href: "/examination/question-bank",
    icon: Database,
  },
];

export const ExaminationNav: React.FC = () => {
  const pathname = usePathname();
  const session = typeof window !== "undefined" ? getActiveAuthSession() : null;
  const isTeacher = String(session?.user?.role || "").toUpperCase() === "TEACHER";
  const visibleItems = isTeacher
    ? NAV_ITEMS.filter(
        (item) =>
          item.href === "/examination/omr-upload" ||
          item.href === "/examination/omr-scanner"
      )
    : NAV_ITEMS;

  return (
    <div className="mb-4 w-full max-w-full border-b border-slate-200/80 pb-2.5 flex flex-nowrap md:flex-wrap items-center gap-2 overflow-x-auto no-scrollbar">
      {visibleItems.map((item) => {
        const Icon = item.icon;
        const isActive =
          pathname === item.href ||
          (item.href === "/examination/paper-designer" &&
            pathname === "/examination/ai-question-paper");

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-1.5 px-3.5 py-2 md:py-1.5 text-xs font-semibold rounded-full md:rounded-lg whitespace-nowrap shrink-0 transition-all active:scale-95",
              isActive
                ? "bg-[#081B4B] text-white shadow-xs font-bold"
                : "bg-slate-100/80 md:bg-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            )}
          >
            <Icon className={cn("h-3.5 w-3.5 shrink-0", isActive ? "text-white" : "text-slate-500")} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </div>
  );
};

