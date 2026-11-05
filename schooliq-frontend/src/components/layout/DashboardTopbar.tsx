"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, Search, HelpCircle, Command, ShieldCheck } from "lucide-react";
import { GlobalSearch } from "./GlobalSearch";
import { NotificationDropdown } from "./NotificationDropdown";
import { ProfileDropdown } from "./ProfileDropdown";
import { SchoolSwitcher } from "./SchoolSwitcher";

interface DashboardTopbarProps {
  onToggleSidebar: () => void;
}

export const DashboardTopbar: React.FC<DashboardTopbarProps> = ({
  onToggleSidebar,
}) => {
  const [showSearchModal, setShowSearchModal] = useState(false);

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
        {/* Left: Sidebar Toggle, School Switcher & Search Bar */}
        <div className="flex items-center gap-3 sm:gap-4 flex-1 max-w-2xl">
          {/* Hamburger Menu Toggle */}
          <button
            suppressHydrationWarning
            onClick={onToggleSidebar}
            aria-label="Toggle Sidebar"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* School Campus Switcher */}
          <div className="hidden lg:block shrink-0">
            <SchoolSwitcher />
          </div>

          {/* Search Pill Input Bar */}
          <div className="relative w-full max-w-sm sm:max-w-md">
            <div
              onClick={() => setShowSearchModal(true)}
              className="flex items-center justify-between w-full rounded-xl bg-[#F0F4FA] px-3.5 py-2 text-xs text-slate-500 hover:bg-[#E8EEF8] hover:text-slate-700 transition-all cursor-pointer select-none"
            >
              <div className="flex items-center gap-2 truncate">
                <Search className="h-4 w-4 text-[#2563EB] shrink-0" />
                <span className="truncate text-slate-500 font-medium">
                  Search for students, enquiries, fees, etc...
                </span>
              </div>
              <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded-md bg-white/80 px-1.5 py-0.5 text-[10.5px] font-mono text-slate-400 border border-slate-200/50 shadow-2xs shrink-0">
                <Command className="h-2.5 w-2.5" /> K
              </kbd>
            </div>
          </div>
        </div>

        {/* Right: Notifications, Help, Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Master Admin Portal Direct Link */}
          <Link
            href="/master-admin"
            title="Open ANVAYROBO Master Admin Console"
            className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold transition-colors border border-blue-200"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
            <span>Master Admin</span>
          </Link>

          {/* Notification Bell Dropdown */}
          <NotificationDropdown />

          {/* Help Circle Button */}
          <button
            aria-label="Help and Documentation"
            title="Help & Knowledge Base"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <HelpCircle className="h-5 w-5" />
          </button>

          {/* Principal Profile Dropdown */}
          <ProfileDropdown />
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
