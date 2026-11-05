"use client";

import React from "react";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export type BadgeVariant =
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "neutral"
  | "teal"
  | "ai";

export type BadgeSize = "sm" | "md" | "lg";

export interface StatusBadgeProps {
  label?: string;
  children?: React.ReactNode;
  variant?: BadgeVariant;
  status?: BadgeVariant | "error" | string;
  size?: BadgeSize;
  dot?: boolean;
  className?: string;
  icon?: React.ReactNode;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  label,
  children,
  variant = "neutral",
  status,
  size = "md",
  dot = false,
  className,
  icon,
}) => {
  const mappedVariant = (status === "error" ? "danger" : status) as BadgeVariant | undefined;
  const activeVariant: BadgeVariant =
    mappedVariant && ["success", "warning", "danger", "info", "neutral", "teal", "ai"].includes(mappedVariant)
      ? mappedVariant
      : variant;
  const variantStyles = {
    success: "bg-emerald-50 text-emerald-700 border-emerald-200/60",
    warning: "bg-amber-50 text-amber-700 border-amber-200/60",
    danger: "bg-rose-50 text-rose-700 border-rose-200/60",
    info: "bg-blue-50 text-blue-700 border-blue-200/60",
    teal: "bg-teal-50 text-teal-700 border-teal-200/60",
    neutral: "bg-slate-100 text-slate-700 border-slate-200",
    ai: "bg-gradient-to-r from-teal-50 to-blue-50 text-blue-800 border-teal-300/60 font-bold",
  };

  const dotColors = {
    success: "bg-emerald-500",
    warning: "bg-amber-500",
    danger: "bg-rose-500",
    info: "bg-blue-500",
    teal: "bg-[#00BFA6]",
    neutral: "bg-slate-400",
    ai: "bg-[#00BFA6] animate-pulse",
  };

  const sizeStyles = {
    sm: "px-2 py-0.5 text-[10px]",
    md: "px-2.5 py-0.5 text-[11px]",
    lg: "px-3 py-1 text-xs",
  };

  const content = children || label;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-semibold tracking-tight transition-colors select-none",
        variantStyles[activeVariant],
        sizeStyles[size],
        className
      )}
    >
      {activeVariant === "ai" && !icon && (
        <Sparkles className="h-3 w-3 shrink-0 text-[#00BFA6]" />
      )}
      {icon && <span className="shrink-0">{icon}</span>}
      {dot && activeVariant !== "ai" && (
        <span
          className={cn("h-1.5 w-1.5 rounded-full shrink-0", dotColors[activeVariant])}
          aria-hidden="true"
        />
      )}
      <span>{content}</span>
    </span>
  );
};
