"use client";

import React, { forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface RadioButtonProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
  description?: string;
}

export const RadioButton = forwardRef<HTMLInputElement, RadioButtonProps>(
  ({ className, label, description, id, checked, disabled, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

    return (
      <label
        htmlFor={inputId}
        className={cn(
          "inline-flex items-start gap-2.5 cursor-pointer select-none",
          disabled && "cursor-not-allowed opacity-50",
          className
        )}
      >
        <div className="relative flex items-center justify-center mt-0.5">
          <input
            id={inputId}
            ref={ref}
            type="radio"
            checked={checked}
            disabled={disabled}
            className="peer sr-only"
            {...props}
          />
          <div
            className={cn(
              "h-4.5 w-4.5 rounded-full border border-slate-300 bg-white transition-all",
              "peer-focus-visible:ring-2 peer-focus-visible:ring-blue-500/20",
              "peer-checked:border-[#2563EB] flex items-center justify-center",
              "hover:border-slate-400"
            )}
          >
            <div className="h-2 w-2 rounded-full bg-[#2563EB] opacity-0 peer-checked:opacity-100 transition-opacity" />
          </div>
        </div>

        {(label || description) && (
          <div className="flex flex-col">
            {label && (
              <span className="text-xs font-semibold text-slate-800 leading-tight">
                {label}
              </span>
            )}
            {description && (
              <span className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                {description}
              </span>
            )}
          </div>
        )}
      </label>
    );
  }
);

RadioButton.displayName = "RadioButton";

