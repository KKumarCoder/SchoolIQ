"use client";

import React from "react";
import { Calendar, ChevronDown } from "lucide-react";

export const DashboardHeader: React.FC = () => {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5">
      {/* Title & Subtitle */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Welcome Back, Principal!
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Here&apos;s what&apos;s happening at your school today.
        </p>
      </div>

      {/* Date Pill Button (Mon, 27 Jan 2025) */}
      <button className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:border-slate-300 self-start sm:self-auto cursor-pointer">
        <Calendar className="h-3.5 w-3.5 text-slate-600" />
        <span>Mon, 27 Jan 2025</span>
        <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
      </button>
    </div>
  );
};
