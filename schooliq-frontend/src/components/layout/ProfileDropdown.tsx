"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  User,
  Building,
  Settings,
  LogOut,
  ChevronDown,
  ShieldCheck,
  HelpCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getActiveAuthSession, logoutAuthSession } from "@/services/masterAdminStore";

export interface ProfileDropdownProps {
  name?: string;
  role?: string;
  id?: string;
  email?: string;
  className?: string;
}

export const ProfileDropdown: React.FC<ProfileDropdownProps> = ({
  name = "Dr. Rajeshwar Sharma",
  role = "Principal",
  id = "PR-0428",
  email = "principal@dpa.edu",
  className,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isMasterAdmin, setIsMasterAdmin] = useState(false);
  const [tenantCode, setTenantCode] = useState<string>("");

  useEffect(() => {
    const session = getActiveAuthSession();
    setIsMasterAdmin(session?.userType === "MASTER_ADMIN");
    if (session?.tenant?.schoolCode) {
      setTenantCode(session.tenant.schoolCode);
    }
  }, []);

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

  const initials = name
    .split(" ")
    .map((n) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const handleSignOut = () => {
    setIsOpen(false);
    logoutAuthSession();
  };

  const logoutUrl = tenantCode ? `/login?code=${tenantCode}` : "/login";

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label="User Profile"
        className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer select-none"
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#081B4B] text-white font-bold text-xs shadow-xs">
          {initials || "PS"}
        </div>
        <div className="hidden sm:flex flex-col text-left">
          <span className="text-xs font-bold text-slate-900 leading-tight">
            {name}
          </span>
          <span className="text-[10px] text-slate-400 font-medium leading-tight">
            {role}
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
        <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white p-2.5 shadow-2xl border border-slate-100 z-50 animate-in fade-in zoom-in-95 duration-150 text-xs">
          {/* Header user identity */}
          <div className="px-3 py-2.5 border-b border-slate-100 bg-slate-50/60 rounded-xl mb-1">
            <div className="flex items-center justify-between gap-1">
              <p className="font-bold text-slate-900 truncate">{name}</p>
              {id && (
                <span className="text-[9px] font-mono text-slate-400">ID: {id}</span>
              )}
            </div>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-teal-50 text-[9.5px] font-bold text-[#00BFA6]">
                <ShieldCheck className="h-3 w-3" /> {role}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 truncate mt-1">{email}</p>
          </div>

          {/* Navigation Links */}
          <div className="py-1 space-y-0.5">
            <Link
              href="/settings/school-profile"
              onClick={() => setIsOpen(false)}
              className="flex w-full items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-50 text-slate-700 transition-colors"
            >
              <User className="h-4 w-4 text-slate-400" />
              <span>Profile Settings</span>
            </Link>

            {/* MULTI-TENANT CHECK: Only show Master Admin Console to actual Master Admins */}
            {isMasterAdmin && (
              <Link
                href="/master-admin"
                onClick={() => setIsOpen(false)}
                className="flex w-full items-center gap-2.5 px-3 py-2 rounded-xl bg-blue-50/80 hover:bg-blue-100/80 text-blue-800 font-bold text-xs transition-colors"
              >
                <ShieldCheck className="h-4 w-4 text-blue-600" />
                <span>Master Admin Console</span>
              </Link>
            )}

            <Link
              href="/settings/academic-configuration"
              onClick={() => setIsOpen(false)}
              className="flex w-full items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-50 text-slate-700 transition-colors"
            >
              <Building className="h-4 w-4 text-slate-400" />
              <span>School Campus & Tenant</span>
            </Link>

            <Link
              href="/settings/roles-and-permissions"
              onClick={() => setIsOpen(false)}
              className="flex w-full items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-50 text-slate-700 transition-colors"
            >
              <Settings className="h-4 w-4 text-slate-400" />
              <span>Preferences & Roles</span>
            </Link>

            <Link
              href="/settings/compliance-and-audit"
              onClick={() => setIsOpen(false)}
              className="flex w-full items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-50 text-slate-700 transition-colors"
            >
              <HelpCircle className="h-4 w-4 text-slate-400" />
              <span>Audit & Compliance</span>
            </Link>
          </div>

          {/* Sign Out */}
          <div className="pt-1 mt-1 border-t border-slate-100">
            <Link
              href={logoutUrl}
              onClick={handleSignOut}
              className="flex w-full items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-rose-50 text-rose-600 font-semibold transition-colors"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
