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

// Mock Data for Charts
const GROWTH_DATA = [
  { month: "Jun", students: 1200, capacity: 2500, schools: 1 },
  { month: "Jul", students: 2100, capacity: 4000, schools: 2 },
  { month: "Aug", students: 3400, capacity: 6000, schools: 2 },
  { month: "Sep", students: 4800, capacity: 7500, schools: 3 },
  { month: "Oct", students: 5900, capacity: 8500, schools: 4 },
  { month: "Nov", students: 6450, capacity: 9200, schools: 4 },
];

const MODULE_ADOPTION_DATA = [
  { module: "Admissions CRM", schools: 4, percentage: 100 },
  { module: "Student SIS", schools: 4, percentage: 100 },
  { module: "Academics Master", schools: 4, percentage: 100 },
  { module: "Biometric Attendance", schools: 4, percentage: 100 },
  { module: "Finance & Fee Counter", schools: 3, percentage: 75 },
  { module: "Staff & HR Payroll", schools: 3, percentage: 75 },
  { module: "Transport & Live GPS", schools: 2, percentage: 50 },
  { module: "Examinations & CBSE", schools: 2, percentage: 50 },
  { module: "Digital Library", schools: 1, percentage: 25 },
  { module: "WhatsApp Gateway", schools: 3, percentage: 75 },
];

const BOARD_DATA = [
  { name: "CBSE Affiliated", value: 3, color: "#2563EB" },
  { name: "ICSE / ISC", value: 1, color: "#00BFA6" },
  { name: "IB / Cambridge", value: 0, color: "#6366F1" },
  { name: "State Board", value: 0, color: "#F59E0B" },
];

export const TenantGrowthChart: React.FC = () => {
  return (
    <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-[0_4px_16px_rgba(15,23,42,0.03)] h-full flex flex-col justify-between">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-900 tracking-tight">
              Multi-Tenant Student Onboarding & Capacity Trend
            </h3>
            <p className="text-[11px] text-slate-500">
              Active student enrollments vs total licensed capacity
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
            <span className="text-slate-600">Enrolled Students</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
            <span className="text-slate-400">Total Capacity</span>
          </div>
        </div>
      </div>

      <div className="w-full h-56 pt-3">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={GROWTH_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorStudents" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2563EB" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#2563EB" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="colorCapacity" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#94A3B8" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#94A3B8" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
            <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} tickLine={false} />
            <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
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
              dataKey="capacity"
              stroke="#94A3B8"
              strokeWidth={1.5}
              strokeDasharray="4 4"
              fillOpacity={1}
              fill="url(#colorCapacity)"
            />
            <Area
              type="monotone"
              dataKey="students"
              stroke="#2563EB"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#colorStudents)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export const ModuleAdoptionChart: React.FC = () => {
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
              Active module distribution across 4 registered school tenants
            </p>
          </div>
        </div>

        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
          12 Core Modules
        </span>
      </div>

      <div className="w-full h-56 pt-3">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={MODULE_ADOPTION_DATA}
            layout="vertical"
            margin={{ top: 5, right: 20, left: 25, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
            <XAxis type="number" domain={[0, 4]} stroke="#94A3B8" fontSize={10} tickLine={false} />
            <YAxis
              dataKey="module"
              type="category"
              stroke="#64748B"
              fontSize={10}
              tickLine={false}
              width={100}
            />
            <Tooltip
              formatter={(value) => [`${value} Schools (${Number(value) * 25}%)`, "Licensed"]}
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
      </div>
    </div>
  );
};

export const BoardDistributionChart: React.FC = () => {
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
            <p className="text-[11px] text-slate-500">Tenants by regulatory board affiliation</p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center gap-6 py-4">
        <div className="w-32 h-32 relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={BOARD_DATA}
                innerRadius={36}
                outerRadius={56}
                paddingAngle={4}
                dataKey="value"
              >
                {BOARD_DATA.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-xl font-extrabold text-slate-900">4</span>
            <span className="text-[9px] text-slate-400 uppercase font-bold">Schools</span>
          </div>
        </div>

        <div className="space-y-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-md bg-blue-600 shrink-0" />
            <span className="font-semibold text-slate-700">CBSE Board (75%)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-md bg-[#00BFA6] shrink-0" />
            <span className="font-semibold text-slate-700">ICSE Board (25%)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-md bg-indigo-500 shrink-0" />
            <span className="text-slate-400">IB / Cambridge (0%)</span>
          </div>
        </div>
      </div>

      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
        <span>Hardware Biometrics:</span>
        <span className="font-bold text-slate-800 flex items-center gap-1">
          <Cpu className="w-3.5 h-3.5 text-blue-600" />
          Posiflow T-6900 + Realtime Face Active
        </span>
      </div>
    </div>
  );
};
