"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Users,
  UserPlus,
  LayoutDashboard,
  Building2,
  Award,
  CalendarCheck2,
  CalendarDays,
  Clock,
  Briefcase,
  FileText,
  TrendingUp,
  FileSpreadsheet,
  IdCard,
  ChevronLeft,
  ChevronRight,
  Menu,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface StaffNavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  badge?: string | number;
  badgeVariant?: "default" | "teal" | "warning";
  exact?: boolean;
}

const navItems: StaffNavItem[] = [
  {
    label: "HR Dashboard",
    href: "/staff",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    label: "Staff Directory",
    href: "/staff/directory",
    icon: Users,
    badge: 142,
    badgeVariant: "default",
  },
  {
    label: "New Staff",
    href: "/staff/new",
    icon: UserPlus,
    badge: "Form",
    badgeVariant: "teal",
  },
  {
    label: "Departments",
    href: "/staff/departments",
    icon: Building2,
    badge: 9,
    badgeVariant: "default",
  },
  {
    label: "Designations",
    href: "/staff/designations",
    icon: Award,
    badge: 14,
    badgeVariant: "default",
  },
  {
    label: "Daily Attendance",
    href: "/staff/attendance",
    icon: CalendarCheck2,
  },
  {
    label: "Biometric Logs",
    href: "/staff/biometric",
    icon: Clock,
    badge: "Live",
    badgeVariant: "teal",
  },
  {
    label: "Leave Applications",
    href: "/staff/leaves",
    icon: CalendarDays,
    badge: 4,
    badgeVariant: "warning",
  },
  {
    label: "Payroll Engine",
    href: "/staff/payroll",
    icon: Briefcase,
  },
  {
    label: "Salary Slips",
    href: "/staff/payslips",
    icon: FileText,
  },
  {
    label: "Appraisal & Reviews",
    href: "/staff/reviews",
    icon: TrendingUp,
  },
  {
    label: "HR Reports",
    href: "/staff/reports",
    icon: FileSpreadsheet,
  },
  {
    label: "Employee Master (ERP)",
    href: "/staff/employee-master",
    icon: IdCard,
    badge: "Counter",
    badgeVariant: "teal",
  },
];

export const StaffNav: React.FC = () => {
  const pathname = usePathname();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Drag-to-scroll tracking
  const isMouseDownRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftStartRef = useRef(0);
  const hasDraggedRef = useRef(false);

  const checkScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 6);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 6);
  }, []);

  useEffect(() => {
    checkScroll();
    const t1 = setTimeout(checkScroll, 100);
    const t2 = setTimeout(checkScroll, 400);
    window.addEventListener("resize", checkScroll);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener("resize", checkScroll);
    };
  }, [checkScroll]);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        el.scrollLeft += e.deltaY * 1.2;
        checkScroll();
      }
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [checkScroll]);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const activeEl = el.querySelector<HTMLElement>("[data-active='true']");
    if (activeEl) {
      activeEl.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
      setTimeout(checkScroll, 350);
    }
  }, [pathname, checkScroll]);

  const scroll = (direction: "left" | "right") => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const scrollAmount = 280;
    el.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
    setTimeout(checkScroll, 300);
  };

  // Drag-to-scroll handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    const el = scrollContainerRef.current;
    if (!el) return;
    isMouseDownRef.current = true;
    hasDraggedRef.current = false;
    startXRef.current = e.pageX - el.offsetLeft;
    scrollLeftStartRef.current = el.scrollLeft;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isMouseDownRef.current) return;
    const el = scrollContainerRef.current;
    if (!el) return;
    const x = e.pageX - el.offsetLeft;
    const walk = (x - startXRef.current) * 1.5;
    if (Math.abs(walk) > 4) {
      hasDraggedRef.current = true;
    }
    el.scrollLeft = scrollLeftStartRef.current - walk;
    checkScroll();
  };

  const handleMouseUpOrLeave = () => {
    isMouseDownRef.current = false;
  };

  return (
    <div className="relative mb-6 border-b border-slate-200/80 pb-2">
      <div className="flex items-center gap-2">
        {/* Left Scroll Button */}
        <button
          type="button"
          onClick={() => scroll("left")}
          disabled={!canScrollLeft}
          aria-label="Scroll navigation left"
          title="Scroll Left"
          className={cn(
            "flex items-center justify-center w-8 h-8 rounded-lg border transition-all shrink-0 z-10",
            canScrollLeft
              ? "bg-white text-slate-700 hover:text-blue-600 hover:border-blue-400 hover:bg-blue-50/50 shadow-sm cursor-pointer"
              : "bg-slate-50 text-slate-300 border-slate-200 cursor-not-allowed opacity-40"
          )}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {/* Scrollable Tabs Track with subtle fade indicators */}
        <div className="relative flex-1 min-w-0 overflow-hidden">
          {canScrollLeft && (
            <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-6 bg-gradient-to-r from-[#F4F7FC] to-transparent z-10" />
          )}

          <div
            ref={scrollContainerRef}
            onScroll={checkScroll}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUpOrLeave}
            onMouseLeave={handleMouseUpOrLeave}
            className="flex items-center gap-1.5 overflow-x-auto py-1 scroll-smooth flex-1 cursor-grab active:cursor-grabbing select-none"
            style={{
              WebkitOverflowScrolling: "touch",
              scrollbarWidth: "thin",
              scrollbarColor: "#CBD5E1 transparent",
            }}
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = item.exact
                ? pathname === item.href
                : pathname === item.href || (item.href !== "/staff" && pathname?.startsWith(item.href));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  data-active={isActive ? "true" : "false"}
                  onClick={(e) => {
                    if (hasDraggedRef.current) {
                      e.preventDefault();
                    }
                  }}
                  className={cn(
                    "flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all shrink-0",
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

          {canScrollRight && (
            <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-[#F4F7FC] to-transparent z-10" />
          )}
        </div>

        {/* Right Scroll Button */}
        <button
          type="button"
          onClick={() => scroll("right")}
          disabled={!canScrollRight}
          aria-label="Scroll navigation right"
          title="Scroll Right to see more tabs"
          className={cn(
            "flex items-center justify-center w-8 h-8 rounded-lg border transition-all shrink-0 z-10",
            canScrollRight
              ? "bg-white text-blue-600 hover:bg-blue-50 border-blue-200 hover:border-blue-400 shadow-sm cursor-pointer"
              : "bg-slate-50 text-slate-300 border-slate-200 cursor-not-allowed opacity-40"
          )}
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        {/* Quick "All Tabs" Dropdown Menu */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setIsDropdownOpen((prev) => !prev)}
            aria-label="View all staff tabs"
            title="All staff tabs dropdown"
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-2xs transition-colors"
          >
            <Menu className="w-3.5 h-3.5 text-blue-600" />
            <span className="hidden sm:inline">Tabs (13)</span>
          </button>

          {isDropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setIsDropdownOpen(false)}
              />
              <div className="absolute right-0 top-full mt-1.5 w-60 bg-white border border-slate-200 rounded-xl shadow-xl z-40 py-1.5 max-h-84 overflow-y-auto">
                <div className="px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 flex items-center justify-between">
                  <span>Staff &amp; HR</span>
                  <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">13</span>
                </div>
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = item.exact
                    ? pathname === item.href
                    : pathname === item.href || (item.href !== "/staff" && pathname?.startsWith(item.href));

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
