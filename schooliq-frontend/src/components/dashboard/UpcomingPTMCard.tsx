"use client";

import React from "react";
import { Calendar, Users } from "lucide-react";
import { UpcomingPTMItem } from "@/types/dashboard";

interface UpcomingPTMCardProps {
  ptms: UpcomingPTMItem[];
}

export const UpcomingPTMCard: React.FC<UpcomingPTMCardProps> = ({ ptms }) => {
  const getDateStyle = (index: number) => {
    switch (index) {
      case 0:
        return {
          bg: "bg-[#ECFDF5]",
          text: "text-[#059669]",
        };
      case 1:
        return {
          bg: "bg-[#EFF6FF]",
          text: "text-[#2563EB]",
        };
      case 2:
        return {
          bg: "bg-[#F5F3FF]",
          text: "text-[#7C3AED]",
        };
      default:
        return {
          bg: "bg-slate-50",
          text: "text-slate-700",
        };
    }
  };

  return (
    <div className="relative flex flex-col justify-between rounded-2xl bg-white p-5 border border-slate-100 shadow-[0_4px_16px_rgba(15,23,42,0.03)] h-full">
      {/* Header */}
      <div className="flex items-center justify-between pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
            <Calendar className="h-4 w-4" />
          </div>
          <h3 className="text-sm font-bold text-slate-900 tracking-tight">
            Upcoming PTM
          </h3>
        </div>

        <button className="text-xs font-semibold text-[#2563EB] hover:underline flex items-center gap-1">
          <span>View All</span>
          <span>→</span>
        </button>
      </div>

      {/* PTM Rows */}
      <div className="space-y-3.5 my-auto py-1">
        {ptms.slice(0, 3).map((ptm, index) => {
          const dateParts = ptm.date.split(" ");
          const dayNum = dateParts[0];
          const monthStr = dateParts[1];
          const style = getDateStyle(index);

          return (
            <div
              key={ptm.id}
              className="flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                {/* Date Square Badge */}
                <div
                  className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl ${style.bg} ${style.text}`}
                >
                  <span className="text-base font-extrabold leading-tight">
                    {dayNum}
                  </span>
                  <span className="text-[10px] font-bold uppercase leading-none">
                    {monthStr}
                  </span>
                </div>

                {/* Class & Time */}
                <div>
                  <h4 className="text-xs font-bold text-slate-900 leading-snug">
                    {ptm.title}
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {ptm.timeSlot}
                  </p>
                </div>
              </div>

              {/* Meetings count */}
              <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium shrink-0">
                <Users className="h-3.5 w-3.5 text-slate-400" />
                <span>{ptm.bookedSlots} Meetings</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
