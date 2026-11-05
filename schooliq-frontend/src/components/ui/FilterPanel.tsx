"use client";

import React, { useState } from "react";
import { Filter, ChevronDown, ChevronUp, RotateCcw } from "lucide-react";
import { Button } from "./Button";
import { cn } from "@/lib/utils";

export interface FilterPanelProps {
  title?: string;
  activeCount?: number;
  isOpenDefault?: boolean;
  onApply?: () => void;
  onReset?: () => void;
  children: React.ReactNode;
  className?: string;
}

export const FilterPanel: React.FC<FilterPanelProps> = ({
  title = "Filter & Refine",
  activeCount = 0,
  isOpenDefault = false,
  onApply,
  onReset,
  children,
  className,
}) => {
  const [isOpen, setIsOpen] = useState(isOpenDefault);

  return (
    <div
      className={cn(
        "rounded-2xl border border-slate-200/90 bg-white transition-all duration-200 overflow-hidden shadow-xs",
        className
      )}
    >
      {/* Header bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-50/70 border-b border-slate-100">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="flex items-center gap-2.5 text-xs font-bold text-slate-800 hover:text-[#081B4B] transition-colors cursor-pointer select-none"
        >
          <Filter className="h-4 w-4 text-[#2563EB]" />
          <span>{title}</span>
          {activeCount > 0 && (
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#00BFA6] text-[10px] font-bold text-slate-950">
              {activeCount}
            </span>
          )}
          {isOpen ? (
            <ChevronUp className="h-4 w-4 text-slate-400 ml-1" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-400 ml-1" />
          )}
        </button>

        <div className="flex items-center gap-2">
          {activeCount > 0 && onReset && (
            <button
              type="button"
              onClick={onReset}
              className="flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-800 transition-colors"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Filter Body */}
      {isOpen && (
        <div className="p-4 space-y-4 animate-in fade-in duration-150">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {children}
          </div>

          {/* Action buttons */}
          {(onApply || onReset) && (
            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              {onReset && (
                <Button variant="ghost" size="sm" onClick={onReset}>
                  Clear all
                </Button>
              )}
              {onApply && (
                <Button variant="teal" size="sm" onClick={onApply}>
                  Apply Filters
                </Button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
