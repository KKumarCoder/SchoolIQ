"use client";

import React from "react";
import {
  Clock,
  UserPlus,
  Coins,
  Calendar,
  CheckCircle2,
} from "lucide-react";
import { RecentActivityItem } from "@/types/dashboard";

interface RecentActivitiesCardProps {
  activities: RecentActivityItem[];
}

export const RecentActivitiesCard: React.FC<RecentActivitiesCardProps> = ({
  activities,
}) => {
  const getActivityStyle = (category: RecentActivityItem["category"]) => {
    switch (category) {
      case "enquiry":
        return {
          icon: UserPlus,
          bg: "bg-[#EFF6FF]",
          color: "text-[#2563EB]",
        };
      case "fee":
        return {
          icon: Coins,
          bg: "bg-[#FEF3C7]",
          color: "text-[#D97706]",
        };
      case "ptm":
        return {
          icon: Calendar,
          bg: "bg-[#F3E8FF]",
          color: "text-[#9333EA]",
        };
      case "attendance":
        return {
          icon: CheckCircle2,
          bg: "bg-[#ECFDF5]",
          color: "text-[#059669]",
        };
      default:
        return {
          icon: Clock,
          bg: "bg-slate-50",
          color: "text-slate-600",
        };
    }
  };

  return (
    <div className="relative flex flex-col justify-between rounded-2xl bg-white p-5 border border-slate-100 shadow-[0_4px_16px_rgba(15,23,42,0.03)] h-full">
      {/* Header */}
      <div className="flex items-center gap-2 pb-3">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
          <Clock className="h-4 w-4" />
        </div>
        <h3 className="text-sm font-bold text-slate-900 tracking-tight">
          Recent Activities
        </h3>
      </div>

      {/* Activity Items List */}
      <div className="space-y-3.5 my-auto py-1">
        {activities.slice(0, 4).map((act) => {
          const style = getActivityStyle(act.category);
          const Icon = style.icon;

          return (
            <div key={act.id} className="flex items-center gap-3">
              {/* Icon Box */}
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${style.bg} ${style.color}`}
              >
                <Icon className="h-4.5 w-4.5" />
              </div>

              {/* Text & Time */}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-slate-800 truncate leading-snug">
                  {act.title}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {act.timeAgo}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
