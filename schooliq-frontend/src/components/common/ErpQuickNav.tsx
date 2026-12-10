"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, Calendar, Users } from "lucide-react";
import { getActiveAuthSession } from "@/services/masterAdminStore";
import { AuthSession } from "@/types/masterAdmin";

interface ErpQuickNavProps {
  activeModule?: "student-detail" | "employee-master" | "fee-collection" | "direct-admission" | "change-section";
  sessionLabel?: string;
  schoolLabel?: string;
}

export const ErpQuickNav: React.FC<ErpQuickNavProps> = ({
  activeModule,
  sessionLabel,
  schoolLabel,
}) => {
  const pathname = usePathname();
  const [activeSession, setActiveSession] = useState<AuthSession | null>(null);

  useEffect(() => {
    const load = () => setActiveSession(getActiveAuthSession());
    load();
    window.addEventListener("schooliq_session_updated", load);
    return () => window.removeEventListener("schooliq_session_updated", load);
  }, []);

  const current = activeModule || (
    pathname.includes("employee-master")
      ? "employee-master"
      : pathname.includes("fee")
      ? "fee-collection"
      : pathname.includes("direct-admission")
      ? "direct-admission"
      : pathname.includes("change-section")
      ? "change-section"
      : "student-detail"
  );

  const nowYear = new Date().getFullYear();
  const computedSession = `${nowYear}-${nowYear + 1}`;
  const displaySchool =
    schoolLabel ||
    (activeSession?.tenant?.name
      ? `${activeSession.tenant.name}${activeSession.tenant.city ? `, ${activeSession.tenant.city}` : ""}`
      : "Active School Campus");
  const displaySession = sessionLabel || computedSession;

  const NAV_ITEMS = [
    {
      id: "student-detail",
      label: "New Student",
      href: "/academics/students/new",
      badge: "SIS",
    },
    {
      id: "employee-master",
      label: "Employee Master",
      href: "/staff/employee-master",
      badge: "HR",
    },
    {
      id: "fee-collection",
      label: "Fee Collection",
      href: "/finance/fees/collection",
      badge: "Accounts",
    },
    {
      id: "direct-admission",
      label: "Direct Admission",
      href: "/academics/students/direct-admission",
      badge: "Walk-in",
    },
    {
      id: "change-section",
      label: "Change Section",
      href: "/academics/students/change-section",
      badge: "Batch",
    },
  ];

  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 bg-gradient-to-r from-[#00897B] via-[#00796B] to-[#00695C] text-white px-3 py-2 rounded-xl shadow-md border border-[#004D40]/30 select-none">
      {/* Left: Quick Switcher Tabs */}
      <div className="flex flex-wrap items-center gap-1.5">
        {NAV_ITEMS.map((item) => {
          const isActive = current === item.id;
          return (
            <Link
              key={item.id}
              href={item.href}
              className={`relative px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-150 flex items-center gap-1.5 cursor-pointer ${
                isActive
                  ? "bg-white text-[#00695C] font-bold shadow-md ring-2 ring-white/50"
                  : "bg-white/10 text-white/90 hover:bg-white/20 hover:text-white"
              }`}
            >
              <span>{item.label}</span>
              {item.badge && (
                <span
                  className={`text-[9.5px] px-1.5 py-0.2 rounded-full font-bold ${
                    isActive
                      ? "bg-[#00695C]/15 text-[#00695C]"
                      : "bg-black/20 text-white/80"
                  }`}
                >
                  {item.badge}
                </span>
              )}
              {isActive && (
                <span className="h-1.5 w-1.5 rounded-full bg-[#00BFA6] animate-pulse" />
              )}
            </Link>
          );
        })}
      </div>

      {/* Right: Real Tenant Campus, Session & Student Directory Shortcut */}
      <div className="flex items-center gap-2.5 text-xs">
        <div className="hidden sm:flex items-center gap-1.5 bg-black/20 px-2.5 py-1 rounded-lg text-emerald-100 text-[11px] border border-white/10">
          <Building2 className="h-3 w-3 text-emerald-300 shrink-0" />
          <span className="truncate max-w-[240px]">{displaySchool}</span>
        </div>

        <div className="flex items-center gap-1.5 bg-black/20 px-2 py-1 rounded-lg text-emerald-100 text-[11px] border border-white/10">
          <Calendar className="h-3 w-3 text-teal-300 shrink-0" />
          <span className="font-bold">{displaySession}</span>
        </div>

        <Link
          href="/academics/students"
          className="flex items-center gap-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-100 px-2.5 py-1 rounded-lg border border-emerald-400/30 font-bold transition-colors"
        >
          <Users className="h-3.5 w-3.5 text-emerald-300" />
          <span>Student Master</span>
        </Link>
      </div>
    </div>
  );
};
