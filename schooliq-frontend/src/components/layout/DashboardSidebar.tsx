"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as Icons from "lucide-react";
import {
  ChevronDown,
  LayoutDashboard,
  Search,
  X,
  ChevronLeft,
} from "lucide-react";
import { SIDEBAR_NAVIGATION } from "@/data/navigation";
import { NavigationGroup } from "@/types/dashboard";
import { cn } from "@/lib/utils";

interface DashboardSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const DashboardSidebar: React.FC<DashboardSidebarProps> = ({
  isOpen,
  onClose,
  isMobileOpen = false,
  onCloseMobile,
}) => {
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState("");

  // Manage open/closed state for each group accordion
  // Default open ADMISSIONS CRM & ACADEMICS
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    overview: true,
    admissions: true,
    academics: true,
    examination: false,
    finance: false,
    transport: false,
    communication: false,
    "ai-intelligence": false,
    operations: false,
    reports: false,
    settings: false,
  });

  // Toggle group open/close
  const toggleGroup = (groupId: string) => {
    setOpenGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  // Safe icon component resolver
  const renderIcon = (iconName: string, isActive: boolean) => {
    const IconComponent =
      (Icons as unknown as Record<string, React.ElementType>)[iconName] ||
      Icons.Circle;
    return (
      <IconComponent
        className={cn(
          "h-4 w-4 shrink-0 transition-colors",
          isActive ? "text-white" : "text-[#7B91B0] group-hover:text-white"
        )}
      />
    );
  };

  // Filter items if user types in search bar
  const filteredGroups = useMemo(() => {
    if (!searchQuery.trim()) return SIDEBAR_NAVIGATION;
    const query = searchQuery.toLowerCase();

    return SIDEBAR_NAVIGATION.map((group) => {
      const matchingItems = group.items.filter((item) =>
        item.label.toLowerCase().includes(query)
      );
      return {
        ...group,
        items: matchingItems,
      };
    }).filter((group) => group.items.length > 0);
  }, [searchQuery]);

  const handleLinkClick = () => {
    if (onCloseMobile) {
      onCloseMobile();
    }
  };

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-xs lg:hidden animate-in fade-in duration-200"
          aria-hidden="true"
        />
      )}

      {/* Main Sidebar Aside */}
      <aside
        suppressHydrationWarning
        className={cn(
          "fixed top-0 bottom-0 left-0 z-40 flex flex-col justify-between",
          "w-64 bg-[#051336] text-white shadow-2xl",
          "transition-all duration-300 ease-in-out select-none border-r border-white/5",
          // Desktop toggle: isOpen ? visible : hidden offscreen
          isOpen ? "lg:translate-x-0" : "lg:-translate-x-full",
          // Mobile toggle: isMobileOpen ? visible : hidden offscreen
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Top Header: Logo + Close/Collapse Button */}
        <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-white/[0.06]">
          <Link href="/" onClick={handleLinkClick} className="block">
            <Image
              src="/anvayrobo-logo-white.png"
              alt="ANVAYROBO"
              width={165}
              height={55}
              className="object-contain"
              priority
            />
          </Link>

          {/* Close button for Mobile and Collapse button for Desktop */}
          <button
            suppressHydrationWarning
            onClick={() => {
              if (onCloseMobile) onCloseMobile();
              onClose();
            }}
            title="Close sidebar"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-4.5 w-4.5 hidden lg:block" />
            <X className="h-4.5 w-4.5 lg:hidden" />
          </button>
        </div>

        {/* Quick Filter Search in Sidebar */}
        <div className="px-4 pt-3 pb-1">
          <div className="flex items-center gap-2 rounded-xl bg-white/[0.06] px-3 py-1.5 text-xs text-slate-300 border border-white/[0.08] focus-within:border-teal-400/50 transition-all">
            <Search className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <input
              type="text"
              placeholder="Search features..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent text-xs text-white placeholder:text-slate-400 focus:outline-hidden"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>

        {/* Scrollable Navigation Groups (Accordion Dropdowns) */}
        <div className="navy-scrollbar flex-1 overflow-y-auto px-3.5 py-2 space-y-3">
          {/* Active Dashboard Button */}
          <div>
            <Link
              href="/"
              onClick={handleLinkClick}
              className={cn(
                "flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-bold text-xs transition-all shadow-md",
                pathname === "/"
                  ? "bg-gradient-to-r from-[#00D4B2] to-[#0084FF] text-white shadow-cyan-500/25"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              )}
            >
              <LayoutDashboard className="h-4.5 w-4.5" />
              <span>Dashboard</span>
            </Link>
          </div>

          {/* All 10 Groups as Collapsible Dropdowns (No counts) */}
          {filteredGroups
            .filter((group) => group.id !== "overview")
            .map((group: NavigationGroup) => {
              // If searching, force open groups that have matching items
              const isGroupOpen = searchQuery
                ? true
                : (openGroups[group.id] ?? false);

              // Check if any child item is active
              const hasActiveChild = group.items.some(
                (item) => pathname === item.href
              );

              return (
                <div key={group.id} className="space-y-1">
                  {/* Dropdown Header Button (Click to open/close) */}
                  <button
                    suppressHydrationWarning
                    onClick={() => toggleGroup(group.id)}
                    className={cn(
                      "flex w-full items-center justify-between px-3 py-1.5 rounded-lg text-[11px] font-bold tracking-wider uppercase transition-colors cursor-pointer select-none",
                      hasActiveChild
                        ? "text-teal-300 bg-white/[0.04]"
                        : "text-[#6882A9] hover:text-white hover:bg-white/[0.04]"
                    )}
                  >
                    <span className="truncate">{group.title}</span>
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 text-slate-400 transition-transform duration-200 shrink-0 ml-1",
                        isGroupOpen ? "rotate-180 text-teal-400" : "rotate-0"
                      )}
                    />
                  </button>

                  {/* Dropdown Items (Collapsible) */}
                  {isGroupOpen && (
                    <div className="space-y-0.5 pt-0.5 pl-1 animate-in fade-in duration-150">
                      {group.items.map((item) => {
                        const isActive = pathname === item.href;

                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={handleLinkClick}
                            className={cn(
                              "group flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all duration-150",
                              isActive
                                ? "bg-gradient-to-r from-[#00D4B2] to-[#0084FF] text-white font-bold shadow-md"
                                : "text-[#94A3B8] hover:bg-white/[0.08] hover:text-white"
                            )}
                          >
                            {renderIcon(item.iconName, isActive)}
                            <span className="truncate">{item.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
        </div>

        {/* Ambient Corner Wave Glow at bottom right of sidebar */}
        <div className="relative h-16 w-full overflow-hidden pointer-events-none">
          <div className="absolute -bottom-6 -right-6 h-28 w-28 rounded-full bg-gradient-to-tr from-[#00D4B2]/40 via-[#0084FF]/30 to-transparent blur-xl" />
        </div>
      </aside>
    </>
  );
};
