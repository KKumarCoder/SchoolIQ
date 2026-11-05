"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, HelpCircle, Command, ShieldCheck, School } from "lucide-react";
import { GlobalSearch } from "./GlobalSearch";
import { NotificationDropdown } from "./NotificationDropdown";
import { ProfileDropdown } from "./ProfileDropdown";
import { SchoolSwitcher } from "./SchoolSwitcher";
import { DigitalClockWatch } from "./DigitalClockWatch";
import { getActiveAuthSession } from "@/services/masterAdminStore";
import { AuthSession } from "@/types/masterAdmin";

interface DashboardTopbarProps {
  onToggleSidebar: () => void;
}

export const DashboardTopbar: React.FC<DashboardTopbarProps> = ({
  onToggleSidebar,
}) => {
  const pathname = usePathname();
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [activeSession, setActiveSession] = useState<AuthSession | null>(null);

  const isMasterAdminRoute = pathname.startsWith("/master-admin");

  useEffect(() => {
    const loadSession = () => {
      setActiveSession(getActiveAuthSession());
    };
    loadSession();

    window.addEventListener("schooliq_session_updated", loadSession);
    window.addEventListener("schooliq_tenants_updated", loadSession);
    return () => {
      window.removeEventListener("schooliq_session_updated", loadSession);
      window.removeEventListener("schooliq_tenants_updated", loadSession);
    };
  }, []);

  const isMasterAdminUser = activeSession?.userType === "MASTER_ADMIN";

  // Global keyboard shortcut listener for Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setShowSearchModal((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <>
      <header
        suppressHydrationWarning
        className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-100 bg-white/95 px-4 sm:px-6 backdrop-blur-md"
      >
        {/* Left: Sidebar Toggle, Title / School Switcher, Search Bar & Real-time Digital Meter */}
        <div className="flex items-center gap-3 sm:gap-4 flex-1 max-w-4xl">
          {/* Hamburger Menu Toggle */}
          <button
            suppressHydrationWarning
            onClick={onToggleSidebar}
            aria-label="Toggle Sidebar"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Master Admin Title OR School Campus Badge */}
          {isMasterAdminRoute ? (
            <div className="hidden md:flex flex-col shrink-0 pr-2">
              <h1 className="text-xs sm:text-sm font-bold text-slate-900 tracking-tight leading-tight flex items-center gap-1.5">
                <span>ANVAYROBO – Master Admin Console</span>
              </h1>
              <p className="text-[10.5px] font-semibold text-slate-400 leading-tight">
                Platform Control Center
              </p>
            </div>
          ) : (
            <div className="hidden lg:block shrink-0">
              <SchoolSwitcher />
            </div>
          )}

          {/* Search Pill Input Bar */}
          <div className="relative w-full max-w-xs sm:max-w-sm">
            <div
              onClick={() => setShowSearchModal(true)}
              className="flex items-center justify-between w-full rounded-xl bg-[#F0F4FA] px-3.5 py-2 text-xs text-slate-500 hover:bg-[#E8EEF8] hover:text-slate-700 transition-all cursor-pointer select-none"
            >
              <div className="flex items-center gap-2 truncate">
                <Search className="h-4 w-4 text-[#2563EB] shrink-0" />
                <span className="truncate text-slate-500 font-medium">
                  {isMasterAdminRoute ? "Search schools, modules, tickets..." : "Search students, enquiries..."}
                </span>
              </div>
              <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded-md bg-white/80 px-1.5 py-0.5 text-[10.5px] font-mono text-slate-400 border border-slate-200/50 shadow-2xs shrink-0">
                <Command className="h-2.5 w-2.5" /> K
              </kbd>
            </div>
          </div>

          {/* Real-time 7-Segment Digital Clock Watch (Matching Reference Image) */}
          <DigitalClockWatch />
        </div>

        {/* Right: Notifications, Help, Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Quick Context Switcher Button:
              - ONLY Master Admins can see ERP/Master Admin toggles.
              - Regular School Users NEVER see any Master Admin buttons. */}
          {isMasterAdminRoute ? (
            <Link
              href="/"
              title="Open School Tenant Workspace"
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-bold transition-all border border-teal-200/70 shadow-2xs"
            >
              <School className="w-3.5 h-3.5 text-teal-600" />
              <span>School ERP View</span>
            </Link>
          ) : isMasterAdminUser ? (
            <Link
              href="/master-admin"
              title="Open ANVAYROBO Master Admin Console"
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold transition-all border border-blue-200 shadow-2xs"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
              <span>Master Admin</span>
            </Link>
          ) : null}

          {/* Notification Bell Dropdown with Red Dot */}
          <div className="relative">
            <NotificationDropdown />
            {isMasterAdminRoute && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white pointer-events-none" />
            )}
          </div>

          {/* Help Circle Button */}
          <button
            aria-label="Help and Documentation"
            title="Help & Knowledge Base"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <HelpCircle className="h-5 w-5" />
          </button>

          {/* Profile Dropdown */}
          <ProfileDropdown
            name={
              isMasterAdminRoute
                ? "Amit Kumar"
                : activeSession?.user?.name || activeSession?.tenant?.principalName || "Dr. Rajeshwar Sharma"
            }
            role={
              isMasterAdminRoute
                ? "Platform Super Admin"
                : activeSession?.user?.role || "Principal & Administrator"
            }
            id={
              isMasterAdminRoute
                ? "SUPER-ADMIN"
                : activeSession?.user?.id || (activeSession?.tenant?.schoolCode ? `${activeSession.tenant.schoolCode}-ADMIN` : "PR-0428")
            }
            email={
              isMasterAdminRoute
                ? "amit@anvayrobo.com"
                : activeSession?.user?.email || activeSession?.tenant?.adminUsername || "principal@dpa.edu"
            }
          />
        </div>
      </header>

      {/* Global Command Palette / Search Modal */}
      <GlobalSearch
        isOpen={showSearchModal}
        onClose={() => setShowSearchModal(false)}
      />
    </>
  );
};
