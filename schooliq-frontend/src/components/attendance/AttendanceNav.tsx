"use client";

import React, { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  ClipboardList,
  Calendar,
  FileText,
  CheckSquare,
  AlertTriangle,
  BarChart3,
  Sliders,
  ChevronLeft,
  ChevronRight,
  Menu,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AttendanceNavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  badge?: string | number;
  badgeVariant?: "default" | "teal" | "warning" | "danger";
  exact?: boolean;
}

const navItems: AttendanceNavItem[] = [
  {
    label: "Command Center",
    href: "/attendance",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    label: "Student Attendance",
    href: "/attendance/students",
    icon: Users,
    badge: "Roll Call",
    badgeVariant: "teal",
  },
  {
    label: "Staff Attendance",
    href: "/attendance/staff",
    icon: GraduationCap,
    badge: 142,
  },
  {
    label: "Monthly Register",
    href: "/attendance/register",
    icon: ClipboardList,
  },
  {
    label: "Calendar View",
    href: "/attendance/calendar",
    icon: Calendar,
  },
  {
    label: "Student Leaves",
    href: "/attendance/student-leaves",
    icon: FileText,
    badge: 6,
    badgeVariant: "warning",
  },
  {
    label: "Corrections Workflow",
    href: "/attendance/corrections",
    icon: CheckSquare,
    badge: 4,
    badgeVariant: "teal",
  },
  {
    label: "Early Warning Alerts",
    href: "/attendance/alerts",
    icon: AlertTriangle,
    badge: 14,
    badgeVariant: "danger",
  },
  {
    label: "Analytics & Reports",
    href: "/attendance/reports",
    icon: BarChart3,
  },
  {
    label: "Rules & Settings",
    href: "/attendance/settings",
    icon: Sliders,
  },
];

export const AttendanceNav: React.FC = () => {
  const pathname = usePathname();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Check scroll position to show/hide chevron buttons
  const checkScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 4);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 4);
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener("resize", checkScroll);
    return () => window.removeEventListener("resize", checkScroll);
  }, []);

  // Native wheel event listener with passive: false to allow horizontal wheel scrolling
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      // If user is scrolling vertically with mouse wheel, convert to horizontal scroll
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        el.scrollLeft += e.deltaY;
        checkScroll();
      }
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  // Auto-scroll active tab into view when navigating
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const activeEl = el.querySelector<HTMLElement>("[data-active='true']");
    if (activeEl) {
      activeEl.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
      setTimeout(checkScroll, 300);
    }
  }, [pathname]);

  const scroll = (direction: "left" | "right") => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const scrollAmount = 240;
    el.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
    setTimeout(checkScroll, 200);
  };

  return (
    <div className="relative mb-6 border-b border-slate-200/80 pb-1.5">
      <div className="flex items-center gap-1.5">
        {/* Left Scroll Button */}
        {canScrollLeft && (
          <button
            type="button"
            onClick={() => scroll("left")}
            aria-label="Scroll navigation left"
            className="hidden sm:flex items-center justify-center w-7 h-7 rounded-lg bg-white/95 border border-slate-300 text-slate-700 hover:text-blue-600 hover:border-blue-400 shadow-sm transition-all shrink-0 z-10"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}

        {/* Scrollable Tabs Track */}
        <div
          ref={scrollContainerRef}
          onScroll={checkScroll}
          className="flex items-center gap-1.5 overflow-x-auto py-1 scroll-smooth scrollbar-thin scrollbar-thumb-slate-300/80 hover:scrollbar-thumb-slate-400 scrollbar-track-transparent flex-1"
          style={{ WebkitOverflowScrolling: "touch" }}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.exact
              ? pathname === item.href
              : pathname === item.href || (item.href !== "/attendance" && pathname?.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                data-active={isActive ? "true" : "false"}
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all shrink-0 select-none",
                  isActive
                    ? "bg-blue-600 text-white shadow-xs font-bold"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/90"
                )}
              >
                <Icon className={cn("h-3.5 w-3.5", isActive ? "text-white" : "text-slate-500")} />
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span
                    className={cn(
                      "px-1.5 py-0.2 rounded-full text-[10px] font-bold tracking-tight",
                      isActive
                        ? "bg-white/20 text-white"
                        : item.badgeVariant === "teal"
                        ? "bg-teal-50 text-[#00BFA6] border border-teal-200"
                        : item.badgeVariant === "warning"
                        ? "bg-amber-50 text-amber-700 border border-amber-200"
                        : item.badgeVariant === "danger"
                        ? "bg-rose-50 text-rose-700 border border-rose-200"
                        : "bg-slate-100 text-slate-600 border border-slate-200"
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        {/* Right Scroll Button */}
        {canScrollRight && (
          <button
            type="button"
            onClick={() => scroll("right")}
            aria-label="Scroll navigation right"
            className="flex items-center justify-center w-7 h-7 rounded-lg bg-white/95 border border-slate-300 text-slate-700 hover:text-blue-600 hover:border-blue-400 shadow-sm transition-all shrink-0 z-10"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        )}

        {/* Quick "All Tabs" Dropdown Menu */}
        <div className="relative shrink-0 ml-1">
          <button
            type="button"
            onClick={() => setIsDropdownOpen((prev) => !prev)}
            aria-label="View all attendance tabs"
            title="All attendance tabs"
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-2xs transition-colors"
          >
            <Menu className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden md:inline">Tabs</span>
          </button>

          {isDropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setIsDropdownOpen(false)}
              />
              <div className="absolute right-0 top-full mt-1.5 w-56 bg-white border border-slate-200 rounded-xl shadow-lg z-40 py-1.5 max-h-80 overflow-y-auto">
                <div className="px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                  All Attendance Tabs (10)
                </div>
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = item.exact
                    ? pathname === item.href
                    : pathname === item.href || (item.href !== "/attendance" && pathname?.startsWith(item.href));

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsDropdownOpen(false)}
                      className={cn(
                        "flex items-center justify-between px-3 py-2 text-xs font-medium transition-colors",
                        isActive
                          ? "bg-blue-50 text-blue-700 font-bold"
                          : "text-slate-700 hover:bg-slate-50"
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <Icon className={cn("w-3.5 h-3.5", isActive ? "text-blue-600" : "text-slate-400")} />
                        <span>{item.label}</span>
                      </div>
                      {item.badge !== undefined && (
                        <span className="text-[10px] px-1.5 py-0.2 rounded-full font-bold bg-slate-100 text-slate-600">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
