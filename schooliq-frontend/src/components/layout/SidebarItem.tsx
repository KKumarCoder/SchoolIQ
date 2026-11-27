"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { resolveLucideIcon } from "@/lib/iconMap";
import { NavigationItem } from "@/types/dashboard";
import { cn } from "@/lib/utils";

interface SidebarItemProps {
  item: NavigationItem;
  isCollapsed?: boolean;
  onNavigate?: () => void;
}

export const SidebarItem: React.FC<SidebarItemProps> = ({
  item,
  isCollapsed = false,
  onNavigate,
}) => {
  const pathname = usePathname();
  const isActive = pathname === item.href;

  // Dynamically resolve Lucide Icon
  const IconComponent = resolveLucideIcon(item.iconName, ChevronRight);

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      title={isCollapsed ? item.label : undefined}
      className={cn(
        "group relative flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium transition-all duration-150 select-none",
        isActive
          ? "bg-gradient-to-r from-[#00BFA6]/25 to-[#2563EB]/25 text-[#19D3AE] font-semibold shadow-xs border-l-[3px] border-[#00BFA6]"
          : "text-slate-300/80 hover:bg-white/[0.06] hover:text-white"
      )}
    >
      <IconComponent
        className={cn(
          "h-4 w-4 shrink-0 transition-transform duration-150 group-hover:scale-110",
          isActive ? "text-[#19D3AE]" : "text-slate-400 group-hover:text-white"
        )}
      />

      {!isCollapsed && (
        <div className="flex flex-1 items-center justify-between overflow-hidden">
          <span className="truncate">{item.label}</span>
          {item.badge && (
            <span
              className={cn(
                "ml-1.5 shrink-0 rounded-full px-2 py-0.5 text-[9.5px] font-bold tracking-tight shadow-2xs",
                item.badge.includes("AI")
                  ? "bg-gradient-to-r from-teal-400 to-blue-500 text-slate-950 font-extrabold"
                  : isActive
                  ? "bg-[#00BFA6] text-slate-950"
                  : "bg-white/10 text-slate-300"
              )}
            >
              {item.badge}
            </span>
          )}
        </div>
      )}

      {/* Glow dot on active */}
      {isActive && !isCollapsed && (
        <span className="h-1.5 w-1.5 rounded-full bg-[#19D3AE] shadow-[0_0_8px_#19D3AE]" />
      )}
    </Link>
  );
};

