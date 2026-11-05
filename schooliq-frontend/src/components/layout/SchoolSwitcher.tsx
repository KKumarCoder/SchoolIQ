"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Building2, Check, ChevronDown, School, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { getMasterSchools, setActiveSchoolTenant, getActiveAuthSession } from "@/services/masterAdminStore";
import { SchoolTenant } from "@/types/masterAdmin";

export interface SchoolSwitcherProps {
  className?: string;
}

export const SchoolSwitcher: React.FC<SchoolSwitcherProps> = ({
  className,
}) => {
  const [schools, setSchools] = useState<SchoolTenant[]>([]);
  const [selectedSchoolId, setSelectedSchoolId] = useState<string>("");
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const load = () => {
      const list = getMasterSchools();
      setSchools(list);
      const activeSession = getActiveAuthSession();
      if (activeSession?.tenant?.id) {
        setSelectedSchoolId(activeSession.tenant.id);
      } else if (list.length > 0 && !selectedSchoolId) {
        setSelectedSchoolId(list[0].id);
      }
    };
    load();

    const handleUpdate = () => load();
    window.addEventListener("schooliq_tenants_updated", handleUpdate);
    window.addEventListener("schooliq_session_updated", handleUpdate);
    return () => {
      window.removeEventListener("schooliq_tenants_updated", handleUpdate);
      window.removeEventListener("schooliq_session_updated", handleUpdate);
    };
  }, [selectedSchoolId]);

  const selectedSchool =
    schools.find((s) => s.id === selectedSchoolId) || schools[0] || {
      id: "default",
      name: "Delhi Public School, R.K. Puram",
      schoolCode: "DPS-RKP",
      city: "New Delhi",
      enabledModules: [],
    };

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

  const handleSelect = (school: SchoolTenant) => {
    setSelectedSchoolId(school.id);
    setActiveSchoolTenant(school);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label="Select School Campus"
        className="flex items-center gap-2 rounded-xl bg-slate-100/90 px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-200/80 transition-colors cursor-pointer select-none border border-slate-200/60 shadow-2xs"
      >
        <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#081B4B] text-teal-300 shrink-0">
          <School className="h-3.5 w-3.5" />
        </div>
        <div className="text-left hidden md:block max-w-[145px]">
          <span className="block truncate font-bold text-slate-900 leading-tight">
            {selectedSchool.name}
          </span>
          <span className="block text-[9.5px] font-medium text-slate-400 leading-tight">
            {selectedSchool.city} • <span className="text-teal-600 font-semibold">{selectedSchool.schoolCode}</span>
          </span>
        </div>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 text-slate-400 transition-transform duration-150 shrink-0",
            isOpen && "rotate-180"
          )}
        />
      </button>

      {isOpen && (
        <div className="absolute left-0 mt-2 w-80 rounded-2xl bg-white p-2.5 shadow-2xl border border-slate-100 z-50 animate-in fade-in zoom-in-95 duration-150 text-xs">
          <div className="px-3 py-2 border-b border-slate-100 mb-1.5">
            <div className="flex items-center justify-between">
              <p className="font-bold text-slate-900">Registered School Tenants</p>
              <span className="px-2 py-0.5 rounded-full bg-blue-50 text-[10px] font-bold text-blue-700">
                {schools.length} Active
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Simulate or inspect school workspaces
            </p>
          </div>

          <div className="max-h-60 overflow-y-auto space-y-1 pr-1">
            {schools.map((school) => {
              const isSelected = school.id === selectedSchool.id;
              const moduleCount = school.enabledModules?.length || 0;

              return (
                <div
                  key={school.id}
                  onClick={() => handleSelect(school)}
                  className={cn(
                    "flex items-center justify-between p-2 rounded-xl cursor-pointer transition-all",
                    isSelected
                      ? "bg-teal-50/80 text-[#081B4B] border border-teal-200/60"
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
                      <p className="font-semibold truncate text-xs">{school.name}</p>
                      <div className="flex items-center gap-2 text-[10px] text-slate-400">
                        <span>{school.city}</span>
                        <span>•</span>
                        <span className="font-mono font-medium text-slate-600">{school.schoolCode}</span>
                        <span>•</span>
                        <span className="text-teal-600 font-medium">{moduleCount} Modules</span>
                      </div>
                    </div>
                  </div>

                  {isSelected && (
                    <Check className="h-4 w-4 text-[#00BFA6] shrink-0 ml-2" />
                  )}
                </div>
              );
            })}
          </div>

          <div className="pt-2 mt-2 border-t border-slate-100">
            <Link
              href="/master-admin/register"
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-center gap-2 w-full py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-xs transition-colors"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-blue-600" />
              <span>+ Onboard New School (Master Admin)</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
