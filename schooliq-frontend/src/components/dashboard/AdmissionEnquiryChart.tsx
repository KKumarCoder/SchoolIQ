"use client";

import React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { BarChart3, ChevronDown } from "lucide-react";
import { AdmissionDataPoint } from "@/types/dashboard";

interface AdmissionEnquiryChartProps {
  data: AdmissionDataPoint[];
}

export const AdmissionEnquiryChart: React.FC<AdmissionEnquiryChartProps> = ({
  data,
}) => {
  return (
    <div className="relative flex flex-col justify-between rounded-2xl bg-white p-5 border border-slate-100 shadow-[0_4px_16px_rgba(15,23,42,0.03)] h-full">
      {/* Header */}
      <div className="flex items-center justify-between pb-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
            <BarChart3 className="h-4 w-4" />
          </div>
          <h3 className="text-sm font-bold text-slate-900 tracking-tight">
            Admission & Enquiry Overview
          </h3>
        </div>

        {/* Dropdown Pill */}
        <button className="flex items-center gap-1.5 rounded-lg border border-slate-200/80 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50">
          <span>This Month</span>
          <ChevronDown className="h-3 w-3 text-slate-400" />
        </button>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-6 py-2 text-xs font-medium">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB]" />
          <span className="text-slate-600">Enquiries</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#00BFA6]" />
          <span className="text-slate-600">Admissions</span>
        </div>
      </div>

      {/* Recharts Area Chart */}
      <div className="h-[210px] w-full pt-1">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
          >
            <defs>
              <linearGradient id="refEnquiries" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2563EB" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#2563EB" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="refAdmissions" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00BFA6" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#00BFA6" stopOpacity={0.0} />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#F1F5F9"
            />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#94A3B8", fontSize: 10.5 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#94A3B8", fontSize: 10.5 }}
              domain={[0, 100]}
              ticks={[0, 20, 40, 60, 80, 100]}
            />

            <Tooltip
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="rounded-xl bg-slate-900 p-2.5 text-white shadow-xl text-[11px]">
                      <p className="font-semibold text-slate-300 border-b border-white/10 pb-1 mb-1">
                        {label} 2025
                      </p>
                      <p className="text-blue-300">
                        Enquiries: <span className="font-bold text-white">{payload[0]?.value}</span>
                      </p>
                      <p className="text-teal-300">
                        Admissions: <span className="font-bold text-white">{payload[1]?.value}</span>
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />

            <Area
              type="monotone"
              dataKey="enquiries"
              stroke="#2563EB"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#refEnquiries)"
            />
            <Area
              type="monotone"
              dataKey="admissions"
              stroke="#00BFA6"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#refAdmissions)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
