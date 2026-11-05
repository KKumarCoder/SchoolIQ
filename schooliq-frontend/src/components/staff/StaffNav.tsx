"use client";

import React, { useRef, useState, useEffect } from "react";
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
  },
  {
    label: "Departments",
    href: "/staff/departments",
    icon: Building2,
    badge: 7,
  },
  {
    label: "Designations",
    href: "/staff/designations",
    icon: Award,
  },
  {
    label: "Attendance",
    href: "/staff/attendance",
    icon: CalendarCheck2,
    badge: "96.4%",
    badgeVariant: "teal",
  },
  {
    label: "Leaves",
    href: "/staff/leaves",
    icon: Clock,
    badge: 4,
    badgeVariant: "warning",
  },
  {
    label: "Workload",
    href: "/staff/workload",
    icon: Briefcase,
  },
  {
    label: "Timetable",
    href: "/staff/timetable",
    icon: CalendarDays,
  },
  {
    label: "Documents",
    href: "/staff/documents",
    icon: FileText,
  },
  {
    label: "Performance",
    href: "/staff/performance",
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
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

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

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        el.scrollLeft += e.deltaY;
        checkScroll();
      }
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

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
              : pathname === item.href || (item.href !== "/staff" && pathname?.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                data-active={isActive ? "true" : "false"}
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all shrink-0 select-none",
                  isActive
                    ? "bg-electric-blue text-white shadow-xs font-bold"
                    : "text-slate-600 hover:text-deep-navy hover:bg-slate-100/80"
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
          <button
            type="button"
            onClick={() => scroll("right")}
            aria-label="Scroll navigation right"
            className="flex items-center justify-center w-7 h-7 rounded-lg bg-white/95 border border-slate-300 text-slate-700 hover:text-blue-600 hover:border-blue-400 shadow-sm transition-all shrink-0 z-10"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        )}

        <div className="relative shrink-0 ml-1">
          <button
            type="button"
            onClick={() => setIsDropdownOpen((prev) => !prev)}
            aria-label="View all staff tabs"
            title="All staff tabs"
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
                  All Staff Tabs ({navItems.length})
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

