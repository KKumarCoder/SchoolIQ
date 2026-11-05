"use client";

import React, { forwardRef } from "react";
import { Calendar } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DatePickerProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
  helperText?: string;
  errorMessage?: string;
  containerClassName?: string;
}

export const DatePicker = forwardRef<HTMLInputElement, DatePickerProps>(
  (
    {
      className,
      label,
      helperText,
      errorMessage,
      id,
      containerClassName,
      disabled,
      ...props
    },
    ref
  ) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);
    const hasError = Boolean(errorMessage);

    return (
      <div className={cn("w-full space-y-1.5", containerClassName)}>
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-semibold text-slate-700"
          >
            {label}
          </label>
        )}

        <div className="relative flex items-center">
          <Calendar className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400" />
          <input
            id={inputId}
            ref={ref}
            type="date"
            disabled={disabled}
            className={cn(
              "w-full rounded-xl border bg-white py-2 pl-9 pr-3.5 text-xs text-slate-900 transition-all",
              "focus:outline-hidden",
              hasError
                ? "border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                : "border-slate-200/90 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15",
              disabled && "bg-slate-50 text-slate-400 cursor-not-allowed",
              className
            )}
            {...props}
          />
        </div>

        {errorMessage ? (
          <p className="text-[11px] font-medium text-rose-500">{errorMessage}</p>
        ) : helperText ? (
          <p className="text-[11px] text-slate-500">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

DatePicker.displayName = "DatePicker";

