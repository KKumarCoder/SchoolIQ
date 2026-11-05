"use client";

import React from "react";
import { Bus, MapPin } from "lucide-react";
import { BusTrackingItem } from "@/types/dashboard";

interface BusTrackingCardProps {
  buses: BusTrackingItem[];
}

export const BusTrackingCard: React.FC<BusTrackingCardProps> = ({ buses }) => {
  const getStatusBadge = (status: BusTrackingItem["status"]) => {
    switch (status) {
      case "on-time":
        return { label: "On Route", bg: "bg-[#ECFDF5] text-[#059669]" };
      case "at-stop":
        return { label: "At School", bg: "bg-[#EFF6FF] text-[#2563EB]" };
      case "delayed":
        return { label: "Delayed", bg: "bg-[#FEE2E2] text-[#DC2626]" };
      default:
        return { label: "In Depot", bg: "bg-slate-100 text-slate-600" };
    }
  };

  return (
    <div className="relative flex flex-col justify-between rounded-2xl bg-white p-5 border border-slate-100 shadow-[0_4px_16px_rgba(15,23,42,0.03)] h-full">
      {/* Header */}
      <div className="flex items-center justify-between pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
            <Bus className="h-4 w-4" />
          </div>
          <h3 className="text-sm font-bold text-slate-900 tracking-tight">
            Bus Tracking (Live)
          </h3>
        </div>

        {/* 12 Active Buses Badge */}
        <span className="flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-semibold text-[#059669]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
          12 Active Buses
        </span>
      </div>

      {/* Split Content: Map Simulation (Left) & Bus List (Right) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 flex-1 items-center">
        {/* Map Simulation Visual (8 Cols) */}
        <div className="md:col-span-8 relative h-48 w-full rounded-2xl bg-[#EBF2F7] overflow-hidden border border-slate-200/60 shadow-inner">
          {/* Stylized Street Grid Background */}
          <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
            {/* Soft Gray Streets */}
            <path d="M -10 40 L 400 40" stroke="#FFFFFF" strokeWidth="8" />
            <path d="M -10 110 L 400 110" stroke="#FFFFFF" strokeWidth="12" />
            <path d="M -10 160 L 400 160" stroke="#FFFFFF" strokeWidth="6" />
            <path d="M 60 -10 L 60 220" stroke="#FFFFFF" strokeWidth="10" />
            <path d="M 180 -10 L 180 220" stroke="#FFFFFF" strokeWidth="14" />
            <path d="M 280 -10 L 280 220" stroke="#FFFFFF" strokeWidth="8" />

            {/* Active Vibrant Teal Route Line */}
            <path
              d="M 30 160 Q 90 150 140 110 T 260 70 T 320 40"
              stroke="#00BFA6"
              strokeWidth="4.5"
              fill="none"
              strokeLinecap="round"
            />

            {/* Route Stops Dots */}
            <circle cx="30" cy="160" r="4.5" fill="#00BFA6" />
            <circle cx="140" cy="110" r="4.5" fill="#00BFA6" />
            <circle cx="260" cy="70" r="4.5" fill="#00BFA6" />

            {/* Destination Pin Marker */}
            <g transform="translate(320, 38)">
              <circle cx="0" cy="0" r="7" fill="#00BFA6" />
              <circle cx="0" cy="0" r="3" fill="#FFFFFF" />
            </g>
          </svg>

          {/* Animated Bus Icon Marker on Route */}
          <div className="absolute top-[48%] left-[45%] -translate-x-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-[#00BFA6] text-white shadow-md ring-4 ring-teal-200/50">
            <Bus className="h-4 w-4" />
          </div>

          {/* Floating 'View Live Tracking' Pill Button */}
          <button className="absolute bottom-2.5 left-2.5 flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-[11px] font-bold text-slate-800 shadow-md border border-slate-100 hover:bg-slate-50 transition-all cursor-pointer">
            <MapPin className="h-3.5 w-3.5 text-slate-600" />
            <span>View Live Tracking</span>
            <span className="text-slate-400">→</span>
          </button>
        </div>

        {/* Bus Status List (4 Cols) */}
        <div className="md:col-span-4 flex flex-col justify-between space-y-2 h-full py-1">
          {buses.slice(0, 4).map((bus) => {
            const badge = getStatusBadge(bus.status);

            return (
              <div
                key={bus.id}
                className="flex items-center justify-between p-2 rounded-xl bg-slate-50/70 border border-slate-100/80 text-xs"
              >
                <span className="font-bold text-slate-800">
                  {bus.routeCode}
                </span>
                <span
                  className={`rounded-md px-2 py-0.5 text-[10.5px] font-semibold ${badge.bg}`}
                >
                  {badge.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
