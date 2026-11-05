"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Users, UserPlus, ArrowUpRight, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

export const StudentsNav: React.FC = () => {
  const pathname = usePathname();

  const navItems = [
    {
      label: "Student Directory",
      href: "/academics/students",
      icon: Users,
      exact: true,
    },
    {
      label: "New Registration",
      href: "/academics/students/new",
      icon: UserPlus,
    },
    {
      label: "Promotion Workflow",
      href: "/academics/students/promotion",
      icon: ArrowUpRight,
    },
    {
      label: "Transfer & TC",
      href: "/academics/students/transfer",
      icon: FileText,
    },
  ];

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-200/80 mb-6">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = item.exact
          ? pathname === item.href
          : pathname?.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-all shrink-0 select-none",
              isActive
                ? "bg-blue-50 text-[#2563EB] shadow-2xs border border-blue-200/60"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70"
            )}
          >
            <Icon className={cn("h-4 w-4", isActive ? "text-[#2563EB]" : "text-slate-400")} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </div>
  );
};

