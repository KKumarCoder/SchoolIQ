"use client";

import React from "react";
import {
  Layers,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  HelpCircle,
  Play,
  History,
  Loader2,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface CentralTestingOverviewBarProps {
  stats: {
    totalModules: number;
    activeModules: number;
    fullyTestedCount: number;
    partiallyTestedCount: number;
    failedCount: number;
    notTestedCount: number;
  };
  isRunningAll: boolean;
  runAllProgress?: {
    current: number;
    total: number;
    currentModuleName: string;
  } | null;
  onRunAllTests: () => void;
  onOpenHistory: () => void;
}

export const CentralTestingOverviewBar: React.FC<CentralTestingOverviewBarProps> = ({
  stats,
  isRunningAll,
  runAllProgress,
  onRunAllTests,
  onOpenHistory,
}) => {
  return (
    <Card className="border border-slate-200/80 bg-white shadow-xs p-5 rounded-2xl space-y-4">
      {/* Top Title & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-blue-600 font-bold text-sm">🧪</span>
            <h2 className="font-bold text-sm sm:text-base text-slate-900 tracking-tight">
              Central Module Testing &amp; Verification Overview
            </h2>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200">
              Platform Integrity Suite
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Execute automated checks across Frontend UI, Backend API, Database, CRUD, RBAC, Tenant Isolation &amp; Hardware drivers.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={onOpenHistory}
            className="text-xs h-8.5 text-slate-700 hover:text-blue-700 font-semibold"
          >
            <History className="w-3.5 h-3.5 mr-1 text-slate-400" />
            Test History
          </Button>

          <Button
            size="sm"
            onClick={onRunAllTests}
            disabled={isRunningAll}
            className={`text-xs h-8.5 font-bold shadow-xs transition-all ${
              isRunningAll
                ? "bg-blue-400 text-white cursor-wait"
                : "bg-blue-600 hover:bg-blue-700 text-white"
            }`}
          >
            {isRunningAll ? (
              <>
                <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                Testing Modules...
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 mr-1.5 fill-current" />
                Run All Tests (13 Modules)
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Progress Bar when Running All */}
      {isRunningAll && runAllProgress && (
        <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 animate-in fade-in space-y-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="flex items-center gap-1.5">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
              Executing Automated Suite: {runAllProgress.currentModuleName}
            </span>
            <span className="font-mono text-blue-700">
              Module {runAllProgress.current} of {runAllProgress.total} (
              {Math.round((runAllProgress.current / runAllProgress.total) * 100)}%)
            </span>
          </div>
          <div className="w-full bg-blue-200/80 rounded-full h-2 overflow-hidden">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{
                width: `${(runAllProgress.current / runAllProgress.total) * 100}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* 6 Summary Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Total Modules */}
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Total Modules
            </span>
            <Layers className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <p className="text-xl font-black text-slate-900 mt-1">
            {stats.totalModules}
          </p>
          <span className="text-[10px] text-slate-400 font-semibold">
            Central Catalog
          </span>
        </div>

        {/* Active Modules */}
        <div className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-200/60">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
              Active Engines
            </span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          </div>
          <p className="text-xl font-black text-emerald-950 mt-1">
            {stats.activeModules}
          </p>
          <span className="text-[10px] text-emerald-600 font-semibold">
            Enabled on Platform
          </span>
        </div>

        {/* Fully Tested Modules */}
        <div className="p-3 rounded-xl bg-teal-50/60 border border-teal-200/70">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700">
              Fully Tested
            </span>
            <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
          </div>
          <p className="text-xl font-black text-teal-950 mt-1">
            {stats.fullyTestedCount}
          </p>
          <span className="text-[10px] text-teal-600 font-semibold">
            100% Tests Passed
          </span>
        </div>

        {/* Partially Tested Modules */}
        <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-200/70">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
              Partially Tested
            </span>
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
          </div>
          <p className="text-xl font-black text-amber-950 mt-1">
            {stats.partiallyTestedCount}
          </p>
          <span className="text-[10px] text-amber-600 font-semibold">
            FE Passed, BE Pending
          </span>
        </div>

        {/* Failed Modules */}
        <div className="p-3 rounded-xl bg-rose-50/50 border border-rose-200/60">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700">
              Failed Modules
            </span>
            <XCircle className="w-3.5 h-3.5 text-rose-600" />
          </div>
          <p className="text-xl font-black text-rose-950 mt-1">
            {stats.failedCount}
          </p>
          <span className="text-[10px] text-rose-600 font-semibold">
            Critical Failure Logged
          </span>
        </div>

        {/* Modules Not Tested */}
        <div className="p-3 rounded-xl bg-slate-100/70 border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
              Not Tested
            </span>
            <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <p className="text-xl font-black text-slate-800 mt-1">
            {stats.notTestedCount}
          </p>
          <span className="text-[10px] text-slate-500 font-semibold">
            Awaiting Test Run
          </span>
        </div>
      </div>
    </Card>
  );
};
