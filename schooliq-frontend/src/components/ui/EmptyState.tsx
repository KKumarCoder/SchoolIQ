"use client";

import React from "react";
import { Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
  secondaryAction?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  secondaryAction,
  className,
}) => {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center p-8 text-center rounded-3xl border border-dashed border-slate-200 bg-white/50",
        className
      )}
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100/80 text-slate-400 mb-4 shadow-inner">
        {icon || <Inbox className="h-7 w-7 stroke-[1.5]" />}
      </div>

      <h3 className="text-sm font-bold text-slate-800 mb-1">{title}</h3>

      {description && (
        <div className="max-w-sm text-xs text-slate-500 leading-relaxed mb-5">
          {description}
        </div>
      )}

      {(action || secondaryAction) && (
        <div className="flex items-center gap-3">
          {action}
          {secondaryAction}
        </div>
      )}
    </div>
  );
};

