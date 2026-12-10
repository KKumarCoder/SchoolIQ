"use client";

import React from "react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { TrendingUp, Layers, PieChart as PieIcon, Cpu } from "lucide-react";

export interface MonthlyUsagePoint {
  month: string;
  schools: number;
  users: number;
  moduleUsage: number;
}

export interface PlanBreakdownPoint {
  code: string;
  name: string;
  count: number;
  percentage: string;
  color: string;
}

export interface TenantEnrollmentPoint {
  schoolCode: string;
  schoolName: string;
  students: number;
}

export interface ModuleAdoptionPoint {
  key: string;
  module: string;
  schools: number;
  percentage: number;
}

export interface BoardDistributionPoint {
  board: string;
  count: number;
  percentage: number;
  color: string;
}

export const PlatformUsageChart: React.FC<{
  data: MonthlyUsagePoint[];
  loading?: boolean;
}> = ({ data, loading = false }) => {
  const hasAnyValues = data.some(
    (d) => d.schools > 0 || d.users > 0 || d.moduleUsage > 0
  );

  return (
    <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-[0_4px_16px_rgba(15,23,42,0.03)] h-full flex flex-col justify-between">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-blue-600" />
          <h3 className="text-xs font-bold text-slate-900 tracking-tight">
            Platform Usage Overview
          </h3>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-semibold">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
            <span className="text-slate-600">Schools</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
            <span className="text-slate-600">Users</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span className="text-slate-600">Module Grants</span>
          </div>
        </div>
      </div>

      <div className="w-full h-56 pt-3 flex items-center justify-center">
        {loading ? (
          <div className="w-full h-full rounded-xl bg-slate-100 animate-pulse" />
        ) : !hasAnyValues ? (
          <div className="text-center text-xs text-slate-400">
            <p className="font-semibold text-slate-500">
              No monthly growth activity recorded in database yet.
            </p>
            <p className="text-[11px] mt-1">
              Data will appear automatically as schools, users, and modules are provisioned.
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
              <defs>
                <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="colorSchools" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0084FF" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#0084FF" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="colorModules" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="month" stroke="#94A3B8" fontSize={10} tickLine={false} />
              <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} allowDecimals={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0F172A",
                  color: "#FFFFFF",
                  borderRadius: "10px",
                  border: "none",
                  fontSize: "12px",
                }}
              />
              <Area
                type="monotone"
                dataKey="users"
                stroke="#8B5CF6"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorUsers)"
              />
              <Area
                type="monotone"
                dataKey="schools"
                stroke="#0084FF"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorSchools)"
              />
              <Area
                type="monotone"
                dataKey="moduleUsage"
                stroke="#10B981"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorModules)"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};

export const SchoolsByPlanChart: React.FC<{
  data: PlanBreakdownPoint[];
  totalSchools: number;
  loading?: boolean;
}> = ({ data, totalSchools, loading = false }) => {
  const nonZeroPlans = data.filter((d) => d.count > 0);

  return (
    <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-[0_4px_16px_rgba(15,23,42,0.03)] h-full flex flex-col justify-between">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <PieIcon className="w-4 h-4 text-blue-600" />
          <h3 className="text-xs font-bold text-slate-900 tracking-tight">
            Schools by Subscription Plan
          </h3>
        </div>
      </div>

      {loading ? (
        <div className="h-36 w-full rounded-xl bg-slate-100 animate-pulse my-3" />
      ) : data.length === 0 ? (
        <div className="h-36 flex items-center justify-center text-center text-xs text-slate-400">
          No subscription plans configured in database yet.
        </div>
      ) : (
        <div className="flex items-center justify-between gap-4 py-2">
          <div className="w-36 h-36 relative shrink-0">
            {nonZeroPlans.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={nonZeroPlans}
                    innerRadius={38}
                    outerRadius={58}
                    paddingAngle={3}
                    dataKey="count"
                  >
                    {nonZeroPlans.map((entry, index) => (
                      <Cell key={`plan-cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full rounded-full border-[12px] border-slate-100" />
            )}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-xl font-extrabold text-slate-900">
                {totalSchools}
              </span>
              <span className="text-[9px] text-slate-400 uppercase font-bold">
                Schools
              </span>
            </div>
          </div>

          <div className="space-y-1.5 text-xs flex-1">
            {data.map((plan) => (
              <div key={plan.code} className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: plan.color }}
                  />
                  <span className="font-semibold text-slate-700 truncate">
                    {plan.name}
                  </span>
                </div>
                <span className="text-slate-500 font-medium text-[11px] shrink-0">
                  {plan.count} ({plan.percentage})
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const TenantEnrollmentChart: React.FC<{
  data: TenantEnrollmentPoint[];
  loading?: boolean;
}> = ({ data, loading = false }) => {
  return (
    <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-[0_4px_16px_rgba(15,23,42,0.03)] h-full flex flex-col justify-between">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-900 tracking-tight">
              Enrolled Students by Registered School
            </h3>
            <p className="text-[11px] text-slate-500">
              Live count from PostgreSQL Student records per tenant
            </p>
          </div>
        </div>
      </div>

      <div className="w-full h-56 pt-3 flex items-center justify-center">
        {loading ? (
          <div className="w-full h-full rounded-xl bg-slate-100 animate-pulse" />
        ) : data.length === 0 ? (
          <p className="text-xs text-slate-400">
            No registered schools found in database.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="schoolCode" stroke="#94A3B8" fontSize={10} tickLine={false} />
              <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} allowDecimals={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0F172A",
                  color: "#FFFFFF",
                  borderRadius: "10px",
                  border: "none",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="students" fill="#2563EB" radius={[4, 4, 0, 0]} barSize={28} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};

export const ModuleAdoptionChart: React.FC<{
  data: ModuleAdoptionPoint[];
  totalSchools: number;
  loading?: boolean;
}> = ({ data, totalSchools, loading = false }) => {
  return (
    <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-[0_4px_16px_rgba(15,23,42,0.03)] h-full flex flex-col justify-between">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-900 tracking-tight">
              Module Licensing Adoption Rate
            </h3>
            <p className="text-[11px] text-slate-500">
              Live enabled TenantModule counts across {totalSchools} registered schools
            </p>
          </div>
        </div>
      </div>

      <div className="w-full h-64 pt-3 flex items-center justify-center">
        {loading ? (
          <div className="w-full h-full rounded-xl bg-slate-100 animate-pulse" />
        ) : data.length === 0 ? (
          <p className="text-xs text-slate-400">
            No modules found in database catalog.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              layout="vertical"
              margin={{ top: 5, right: 20, left: 25, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
              <XAxis
                type="number"
                domain={[0, Math.max(1, totalSchools)]}
                allowDecimals={false}
                stroke="#94A3B8"
                fontSize={10}
                tickLine={false}
              />
              <YAxis
                dataKey="module"
                type="category"
                stroke="#64748B"
                fontSize={10}
                tickLine={false}
                width={140}
              />
              <Tooltip
                formatter={(value) => [`${value} Schools`, "Enabled"]}
                contentStyle={{
                  backgroundColor: "#0F172A",
                  color: "#FFFFFF",
                  borderRadius: "10px",
                  border: "none",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="schools" fill="#00BFA6" radius={[0, 4, 4, 0]} barSize={11} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};

export const BoardDistributionChart: React.FC<{
  data: BoardDistributionPoint[];
  totalSchools: number;
  loading?: boolean;
}> = ({ data, totalSchools, loading = false }) => {
  const nonZero = data.filter((d) => d.count > 0);

  return (
    <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-[0_4px_16px_rgba(15,23,42,0.03)] h-full flex flex-col justify-between">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <PieIcon className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-900 tracking-tight">
              Affiliation Board Distribution
            </h3>
            <p className="text-[11px] text-slate-500">Tenants by regulatory board</p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="h-36 w-full rounded-xl bg-slate-100 animate-pulse my-3" />
      ) : data.length === 0 ? (
        <div className="h-36 flex items-center justify-center text-xs text-slate-400">
          No schools registered in database yet.
        </div>
      ) : (
        <div className="flex items-center justify-center gap-6 py-4">
          <div className="w-32 h-32 relative shrink-0">
            {nonZero.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={nonZero}
                    innerRadius={36}
                    outerRadius={56}
                    paddingAngle={4}
                    dataKey="count"
                  >
                    {nonZero.map((entry, index) => (
                      <Cell key={`board-cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full rounded-full border-[12px] border-slate-100" />
            )}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-xl font-extrabold text-slate-900">
                {totalSchools}
              </span>
              <span className="text-[9px] text-slate-400 uppercase font-bold">
                Schools
              </span>
            </div>
          </div>

          <div className="space-y-2 text-xs">
            {data.map((b) => (
              <div key={b.board} className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-md shrink-0"
                  style={{ backgroundColor: b.color }}
                />
                <span className="font-semibold text-slate-700">
                  {b.board} ({b.count} · {b.percentage}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
        <span>Registry Source:</span>
        <span className="font-bold text-slate-800 flex items-center gap-1">
          <Cpu className="w-3.5 h-3.5 text-blue-600" />
          Neon PostgreSQL Live
        </span>
      </div>
    </div>
  );
};
