"use client";

import React from "react";
import {
  BarChart3,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  TenantGrowthChart,
  ModuleAdoptionChart,
  BoardDistributionChart,
  PlatformUsageChart,
  SchoolsByPlanChart,
} from "../charts/MasterAdminCharts";

export const PlatformAnalyticsView: React.FC = () => {
  return (
    <div className="space-y-5 pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-200/60 text-blue-600 flex items-center justify-center font-bold">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
                Platform Analytics &amp; Growth Insights
              </h1>
              <span className="px-2 py-0.5 text-[10px] font-black uppercase tracking-wider rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                Executive Intelligence
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Aggregated platform usage metrics, school capacity trends, module licensing adoption, and board distributions.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="text-xs h-8.5 text-slate-700 hover:text-blue-700 font-semibold">
            <Download className="w-3.5 h-3.5 mr-1" />
            Export Executive Report
          </Button>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Platform Usage Overview */}
        <div className="lg:col-span-7">
          <PlatformUsageChart />
        </div>

        {/* Schools by Plan */}
        <div className="lg:col-span-5">
          <SchoolsByPlanChart />
        </div>

        {/* Student Onboarding & Capacity */}
        <div className="lg:col-span-7">
          <TenantGrowthChart />
        </div>

        {/* Regulatory Board Distribution */}
        <div className="lg:col-span-5">
          <BoardDistributionChart />
        </div>

        {/* Module Adoption Heatmap */}
        <div className="lg:col-span-12">
          <ModuleAdoptionChart />
        </div>
      </div>
    </div>
  );
};