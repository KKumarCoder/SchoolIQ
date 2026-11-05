"use client";

import React, { useState, useRef, useEffect } from "react";
import { Building2, Check, ChevronDown, School } from "lucide-react";
import { SchoolBranch } from "@/types/dashboard";
import { cn } from "@/lib/utils";

const sampleBranches: SchoolBranch[] = [
  {
    id: "branch-main",
    name: "Delhi Public Academy",
    branchCode: "DPA-MAIN",
    city: "New Delhi",
    isPrimary: true,
  },
  {
    id: "branch-gurugram",
    name: "Delhi Public Academy - Gurugram",
    branchCode: "DPA-GGN",
    city: "Gurugram",
    isPrimary: false,
  },
  {
    id: "branch-noida",
    name: "Delhi Public Academy - Noida Ext.",
    branchCode: "DPA-NOIDA",
    city: "Noida",
    isPrimary: false,
  },
];

export interface SchoolSwitcherProps {
  branches?: SchoolBranch[];
  currentBranchId?: string;
  onBranchChange?: (branch: SchoolBranch) => void;
  className?: string;
}

export const SchoolSwitcher: React.FC<SchoolSwitcherProps> = ({
  branches = sampleBranches,
  currentBranchId = "branch-main",
  onBranchChange,
  className,
}) => {
  const [selectedId, setSelectedId] = useState(currentBranchId);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedBranch =
    branches.find((b) => b.id === selectedId) || branches[0];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const handleSelect = (branch: SchoolBranch) => {
    setSelectedId(branch.id);
    setIsOpen(false);
    if (onBranchChange) onBranchChange(branch);
  };

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label="Select School Campus"
        className="flex items-center gap-2 rounded-xl bg-slate-100/80 px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-200/70 transition-colors cursor-pointer select-none border border-slate-200/50"
      >
        <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#081B4B] text-teal-300">
          <School className="h-3.5 w-3.5" />
        </div>
        <div className="text-left hidden md:block">
          <span className="block truncate max-w-[130px] font-bold text-slate-900 leading-tight">
            {selectedBranch.name}
          </span>
          <span className="block text-[9.5px] font-medium text-slate-400 leading-tight">
            {selectedBranch.city}
          </span>
        </div>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 text-slate-400 transition-transform duration-150",
            isOpen && "rotate-180"
          )}
        />
      </button>

      {isOpen && (
        <div className="absolute left-0 mt-2 w-72 rounded-2xl bg-white p-2 shadow-2xl border border-slate-100 z-50 animate-in fade-in zoom-in-95 duration-150 text-xs">
          <div className="px-3 py-2 border-b border-slate-100 mb-1">
            <p className="font-bold text-slate-900">Switch School Campus</p>
            <p className="text-[11px] text-slate-400">
              Select a branch to manage its data
            </p>
          </div>

          <div className="space-y-0.5">
            {branches.map((b) => {
              const isSelected = b.id === selectedId;
              return (
                <div
                  key={b.id}
                  onClick={() => handleSelect(b)}
                  className={cn(
                    "flex items-center justify-between p-2 rounded-xl cursor-pointer transition-colors",
                    isSelected
                      ? "bg-teal-50/70 text-[#081B4B]"
                      : "hover:bg-slate-50 text-slate-700"
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Building2
                      className={cn(
                        "h-4 w-4 shrink-0",
                        isSelected ? "text-[#00BFA6]" : "text-slate-400"
                      )}
                    />
                    <div className="truncate">
                      <p className="font-semibold truncate">{b.name}</p>
                      <p className="text-[10px] text-slate-400">
                        {b.city} • {b.branchCode}
                      </p>
                    </div>
                  </div>

                  {isSelected && (
                    <Check className="h-4 w-4 text-[#00BFA6] shrink-0 ml-2" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
