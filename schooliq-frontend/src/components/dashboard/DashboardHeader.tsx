"use client";

import React, { useState, useEffect } from "react";
import { Calendar, Building } from "lucide-react";
import { getActiveAuthSession } from "@/services/masterAdminStore";
import { AuthSession } from "@/types/masterAdmin";
import { getRolePolicy } from "@/lib/rbac";

export const DashboardHeader: React.FC = () => {
  const [activeSession, setActiveSession] = useState<AuthSession | null>(null);
  const [currentDateFormatted, setCurrentDateFormatted] = useState<string>("");

  useEffect(() => {
    const syncHeader = () => {
      setActiveSession(getActiveAuthSession());
      const now = new Date();
      setCurrentDateFormatted(
        now.toLocaleDateString("en-IN", {
          weekday: "short",
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      );
    };

    const timer = setTimeout(syncHeader, 0);
    const handleSessionUpdate = () => {
      setActiveSession(getActiveAuthSession());
    };
    window.addEventListener("schooliq_session_updated", handleSessionUpdate);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("schooliq_session_updated", handleSessionUpdate);
    };
  }, []);

  const principalName =
    activeSession?.user?.name ||
    activeSession?.tenant?.principalName ||
    "Member";

  const schoolName =
    activeSession?.tenant?.name ||
    "School Workspace";

  const schoolCode = activeSession?.tenant?.schoolCode || "TENANT";
  const rolePolicy = getRolePolicy(activeSession?.user?.role);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5">
      {/* Title */}
      <div>
        <h1 className="text-lg sm:text-2xl font-bold tracking-tight text-slate-900">
          Welcome Back, {principalName}!
        </h1>
      </div>

      {/* Real-time Dynamic Date Pill */}
      <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs self-start sm:self-auto select-none">
        <Calendar className="h-3.5 w-3.5 text-[#2563EB]" />
        <span>{currentDateFormatted || "Live Academic Session"}</span>
      </div>
    </div>
  );
};
