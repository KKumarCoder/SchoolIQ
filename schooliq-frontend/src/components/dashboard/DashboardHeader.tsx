"use client";

import React, { useState, useEffect } from "react";
import { Calendar, Building, Sparkles } from "lucide-react";
import { getActiveAuthSession } from "@/services/masterAdminStore";
import { AuthSession } from "@/types/masterAdmin";

export const DashboardHeader: React.FC = () => {
  const [activeSession, setActiveSession] = useState<AuthSession | null>(null);
  const [currentDateFormatted, setCurrentDateFormatted] = useState<string>("");

  useEffect(() => {
    setActiveSession(getActiveAuthSession());

    const updateTime = () => {
      const now = new Date();
      const formatted = now.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      });
      setCurrentDateFormatted(formatted);
    };
    updateTime();

    const handleSessionUpdate = () => {
      setActiveSession(getActiveAuthSession());
    };
    window.addEventListener("schooliq_session_updated", handleSessionUpdate);
    return () => window.removeEventListener("schooliq_session_updated", handleSessionUpdate);
  }, []);

  const principalName =
    activeSession?.user?.name ||
    activeSession?.tenant?.principalName ||
    "Principal";

  const schoolName =
    activeSession?.tenant?.name ||
    "School Workspace";

  const schoolCode = activeSession?.tenant?.schoolCode || "SRPS";

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5">
      {/* Title & Dynamic School Subtitle */}
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Welcome Back, {principalName}!
          </h1>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-teal-50 border border-teal-200/80 text-[10.5px] font-bold text-teal-800 font-mono">
            {schoolCode}
          </span>
        </div>
        <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
          <Building className="h-3 w-3 text-slate-400" />
          <span>{schoolName} &bull; Live Academic Workspace</span>
        </p>
      </div>

      {/* Real-time Dynamic Date Pill */}
      <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs self-start sm:self-auto select-none">
        <Calendar className="h-3.5 w-3.5 text-[#2563EB]" />
        <span>{currentDateFormatted || "Live Academic Session"}</span>
      </div>
    </div>
  );
};
