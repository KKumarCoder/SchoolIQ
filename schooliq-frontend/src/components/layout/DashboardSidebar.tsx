"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Circle,
  Cpu,
  Crown,
  LayoutDashboard,
  School,
  Search,
  X,
} from "lucide-react";
import { resolveLucideIcon } from "@/lib/iconMap";
import { SIDEBAR_NAVIGATION, MASTER_ADMIN_NAVIGATION } from "@/data/navigation";
import { NavigationGroup } from "@/types/dashboard";
import { cn } from "@/lib/utils";
import { getActiveAuthSession } from "@/services/masterAdminStore";
import { ModuleKey } from "@/types/masterAdmin";
import { isGroupAllowedForRole } from "@/lib/rbac";

const GROUP_MODULE_MAP: Record<string, ModuleKey[]> = {
  overview: [],
  admissions: ["admissions"],
  academics: ["academics", "sis", "timetable", "attendance"],
  attendance: ["academics", "attendance"],
  staff: ["staff"],
  "staff-hr": ["staff"],
  examination: ["examinations"],
  finance: ["finance"],
  transport: ["transport"],
  library: ["operations", "library"],
  communication: ["communication"],
  "ai-intelligence": ["ai-intelligence", "reports"],
  operations: ["operations", "library"],
  reports: ["reports"],
  settings: ["settings"],
};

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

  // Manage open/closed state for Master Admin dropdown items (Module Management default open)
  const [openMasterSubItems, setOpenMasterSubItems] = useState<
    Record<string, boolean>
  >({
    modules: true,
    schools: false,
    users: false,
  });

  const [activeSession, setActiveSession] = useState(() => getActiveAuthSession());

  React.useEffect(() => {
    const handleUpdate = () => {
      setActiveSession(getActiveAuthSession());
    };
    window.addEventListener("schooliq_session_updated", handleUpdate);
    window.addEventListener("schooliq_tenants_updated", handleUpdate);
    return () => {
      window.removeEventListener("schooliq_session_updated", handleUpdate);
      window.removeEventListener("schooliq_tenants_updated", handleUpdate);
    };
  }, []);

  const schoolEnabledModules = useMemo(
    () => activeSession?.tenant?.enabledModules || [],
    [activeSession]
  );
  const activeRole = activeSession?.user?.role;

  const isGroupAllowedForTenant = React.useCallback(
    (groupId: string) => {
      if (!isGroupAllowedForRole(activeRole, groupId)) {
        return false;
      }
      if (schoolEnabledModules.length === 0) return true;
      const required = GROUP_MODULE_MAP[groupId];
      if (!required || required.length === 0) return true;
      return required.some((mod) => schoolEnabledModules.includes(mod));
    },
    [activeRole, schoolEnabledModules]
  );

  const isMasterAdminRoute = pathname.startsWith("/master-admin");

  const toggleMasterSubItem = (id: string) => {
    setOpenMasterSubItems((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Toggle group open/close
  const toggleGroup = (groupId: string) => {
    setOpenGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  // Safe icon component resolver
  const renderIcon = (iconName: string, isActive: boolean) => {
    const IconComponent = resolveLucideIcon(iconName, Circle);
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

  // Master Admin filtered navigation items
  const filteredMasterItems = useMemo(() => {
    if (!searchQuery.trim()) return MASTER_ADMIN_NAVIGATION;
    const query = searchQuery.toLowerCase();
    return MASTER_ADMIN_NAVIGATION.filter((item) =>
      item.label.toLowerCase().includes(query)
    );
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
          "fixed top-0 bottom-0 left-0 z-40 flex flex-col",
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
        <div className="navy-scrollbar flex-1 overflow-y-auto min-h-0 px-3.5 pt-2 pb-8 space-y-3">
          {isMasterAdminRoute ? (
            /* =========================================================================
               MASTER ADMIN CONSOLE SIDEBAR (EXACT 10 APPROVED PRIMARY NAVIGATION ITEMS)
               ========================================================================= */
            <div className="space-y-1">
              {/* Master Admin Header Pill */}
              <div className="mb-2">
                <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-900/60 to-indigo-950/80 border border-blue-400/30 text-xs font-bold text-amber-300 shadow-xs">
                  <span className="flex items-center gap-1.5">
                    <Crown className="h-3.5 w-3.5 text-amber-400" />
                    Master Admin Console
                  </span>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                </div>
              </div>

              {/* The 10 Primary Navigation Items */}
              <div className="space-y-1">
                {filteredMasterItems.map((item) => {
                  const hasSubItems = !!(item.subItems && item.subItems.length > 0);
                  const isSubOpen =
                    (openMasterSubItems[item.id] ?? false) ||
                    (item.id === "schools" &&
                      (pathname.startsWith("/master-admin/schools") ||
                        pathname === "/master-admin/register")) ||
                    (item.id === "users" &&
                      (pathname.startsWith("/master-admin/users") ||
                        pathname === "/master-admin/credentials")) ||
                    (item.id === "modules" &&
                      pathname.startsWith("/master-admin/modules"));
                  const isActive =
                    item.href === "/master-admin"
                      ? pathname === "/master-admin"
                      : pathname === item.href || pathname.startsWith(`${item.href}/`);

                  return (
                    <div key={item.id} className="space-y-0.5">
                      <div
                        onClick={() => {
                          if (hasSubItems) {
                            toggleMasterSubItem(item.id);
                          }
                        }}
                        className={cn(
                          "group flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all duration-150 select-none cursor-pointer",
                          isActive && !hasSubItems
                            ? "bg-gradient-to-r from-[#00D4B2] to-[#0084FF] text-white font-bold shadow-md shadow-cyan-500/25"
                            : isActive
                              ? "bg-white/[0.08] text-white font-bold"
                              : "text-[#94A3B8] hover:bg-white/[0.08] hover:text-white"
                        )}
                      >
                        <Link
                          href={item.href}
                          onClick={(e) => {
                            if (hasSubItems) {
                              e.stopPropagation();
                              toggleMasterSubItem(item.id);
                            } else {
                              handleLinkClick();
                            }
                          }}
                          className="flex items-center gap-2.5 truncate flex-1"
                        >
                          {renderIcon(item.iconName, isActive)}
                          <span className="truncate">{item.label}</span>
                        </Link>

                        <div className="flex items-center gap-1.5 shrink-0 ml-1">
                          {item.badge && (
                            <span className="px-1.5 py-0.2 rounded-full bg-red-500/90 text-[10px] font-bold text-white shadow-2xs">
                              {item.badge}
                            </span>
                          )}
                          {hasSubItems && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleMasterSubItem(item.id);
                              }}
                              className="p-0.5 hover:text-white text-slate-400 transition-colors"
                            >
                              {isSubOpen ? (
                                <ChevronDown className="h-3.5 w-3.5 text-teal-300" />
                              ) : (
                                <ChevronRight className="h-3.5 w-3.5" />
                              )}
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Dropdown Sub-Items (All Modules from Screenshot) */}
                      {hasSubItems && isSubOpen && (
                        <div className="pl-4 pr-1 py-1 space-y-0.5 border-l border-white/10 ml-4 animate-in slide-in-from-top-1 duration-150">
                          {item.subItems!.map((sub) => {
                            const isSubActive =
                              pathname === sub.href ||
                              (sub.href === "/master-admin/schools/register" &&
                                pathname === "/master-admin/register") ||
                              (sub.href.includes("?module=") &&
                                typeof window !== "undefined" &&
                                window.location.search.includes(sub.href.split("?")[1]));

                            return (
                              <Link
                                key={sub.label}
                                href={sub.href}
                                onClick={handleLinkClick}
                                className={cn(
                                  "flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors select-none",
                                  isSubActive
                                    ? "text-teal-300 font-bold bg-white/[0.08]"
                                    : "text-slate-400 hover:text-white hover:bg-white/[0.04]"
                                )}
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0 opacity-70" />
                                <span className="truncate">{sub.label}</span>
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Bottom Multi-School ERP Card (Approved Design from Screenshot) */}
              <div className="pt-3">
                <div className="p-3.5 rounded-2xl bg-gradient-to-br from-indigo-950/70 via-blue-950/60 to-slate-900/90 border border-indigo-500/20 shadow-lg relative overflow-hidden">
                  <div className="flex items-center gap-2.5 mb-2">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-400 via-indigo-500 to-purple-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/30 shrink-0">
                      <Cpu className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[11px] font-black tracking-wide text-white leading-tight">ANVAYROBO</p>
                      <p className="text-[9.5px] font-medium text-slate-400 leading-tight">Multi-School ERP Platform</p>
                    </div>
                  </div>
                  <div className="space-y-1 text-[10px] text-slate-300 font-medium">
                    <div className="flex items-center gap-1.5 text-teal-300">
                      <Check className="w-3 h-3 text-teal-400 shrink-0" />
                      <span>One Platform, Multiple Schools</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-300">
                      <Check className="w-3 h-3 text-cyan-400 shrink-0" />
                      <span>Modular & Scalable</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-300">
                      <Check className="w-3 h-3 text-indigo-400 shrink-0" />
                      <span>Secure & Role Based Access</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Switch to School ERP View */}
              <div className="pt-1">
                <Link
                  href="/"
                  onClick={handleLinkClick}
                  className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 hover:text-white text-[11px] font-semibold transition-colors border border-white/5"
                >
                  <span className="flex items-center gap-2">
                    <School className="h-3.5 w-3.5 text-teal-400" />
                    Open School ERP View
                  </span>
                  <ArrowUpRight className="h-3 w-3 text-slate-400" />
                </Link>
              </div>
            </div>
          ) : (
            /* =========================================================================
               SCHOOL ERP WORKSPACE SIDEBAR (TENANT MODULES ONLY — NO MASTER ADMIN)
               ========================================================================= */
            <>
              {/* Active School Dashboard Link */}
              <div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between px-2.5 py-1 rounded-md bg-teal-500/10 border border-teal-400/20 text-[9.5px] font-bold text-teal-300 uppercase tracking-wider">
                    <span className="flex items-center gap-1.5">
                      <School className="h-3 w-3 text-teal-400" />
                      School Tenant Workspace
                    </span>
                    <span className="text-slate-400 font-mono text-[9px]">ISOLATED</span>
                  </div>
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
                    <span>School Dashboard</span>
                  </Link>
                </div>
              </div>

              {/* School ERP Modular Groups (Filtered dynamically by School's Assigned Modules) */}
              {filteredGroups
                .filter(
                  (group) =>
                    group.id !== "overview" &&
                    group.id !== "master-admin" &&
                    isGroupAllowedForTenant(group.id)
                )
                .map((group: NavigationGroup) => {
                  const isGroupOpen = searchQuery
                    ? true
                    : (openGroups[group.id] ?? false);

                  const hasActiveChild = group.items.some(
                    (item) => pathname === item.href
                  );

                  return (
                    <div key={group.id} className="space-y-1">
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
            </>
          )}
        </div>
      </aside>
    </>
  );
};
