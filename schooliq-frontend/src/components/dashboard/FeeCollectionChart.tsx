"use client";

import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { ReceiptText, ChevronDown, Coins } from "lucide-react";
import { FeeCollectionDataPoint } from "@/types/dashboard";

interface FeeCollectionChartProps {
  data: FeeCollectionDataPoint[];
}

export const FeeCollectionChart: React.FC<FeeCollectionChartProps> = ({
  data,
}) => {
  const hasData =
    data &&
    data.length > 0 &&
    data.some((d) => (d.collected || 0) > 0 || (d.pending || 0) > 0);

  return (
    <div className="relative flex flex-col justify-between rounded-2xl bg-white p-5 border border-slate-100 shadow-[0_4px_16px_rgba(15,23,42,0.03)] h-full">
      {/* Header */}
      <div className="flex items-center justify-between pb-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
            <ReceiptText className="h-4 w-4" />
          </div>
          <h3 className="text-sm font-bold text-slate-900 tracking-tight">
            Fee Collection Trend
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
          <span className="text-slate-600">Collected</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#A7F3D0]" />
          <span className="text-slate-600">Pending</span>
        </div>
      </div>

      {/* Stacked Bar Chart OR Proper Zero State */}
      <div className="h-[210px] w-full pt-1 flex items-center justify-center">
        {!hasData ? (
          <div className="flex flex-col items-center justify-center text-center p-4">
            <div className="w-10 h-10 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mb-2 shadow-inner">
              <Coins className="h-5 w-5" />
            </div>
            <p className="text-xs font-bold text-slate-800">No Fee Transactions Recorded</p>
            <p className="text-[11px] text-slate-400 max-w-[240px] mt-0.5 leading-snug">
              Collected installments and pending fee receipts will populate in real time here.
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
              barGap={3}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#F1F5F9"
              />
              <XAxis
                dataKey="period"
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#94A3B8", fontSize: 10.5 }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#94A3B8", fontSize: 10.5 }}
              />

              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="rounded-xl bg-slate-900 p-2.5 text-white shadow-xl text-[11px]">
                        <p className="font-semibold text-slate-300 border-b border-white/10 pb-1 mb-1">
                          {label}
                        </p>
                        <p className="text-blue-300">
                          Collected: <span className="font-bold text-white">₹{payload[0]?.value}L</span>
                        </p>
                        <p className="text-emerald-300">
                          Pending: <span className="font-bold text-white">₹{payload[1]?.value}L</span>
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />

              <Bar
                dataKey="collected"
                fill="#2563EB"
                radius={[4, 4, 0, 0]}
                maxBarSize={14}
              />
              <Bar
                dataKey="pending"
                fill="#A7F3D0"
                radius={[4, 4, 0, 0]}
                maxBarSize={14}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};
