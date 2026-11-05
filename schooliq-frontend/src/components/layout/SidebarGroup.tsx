"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { NavigationGroup } from "@/types/dashboard";
import { SidebarItem } from "./SidebarItem";
import { cn } from "@/lib/utils";

interface SidebarGroupProps {
  group: NavigationGroup;
  isCollapsed?: boolean;
  onNavigate?: () => void;
}

export const SidebarGroup: React.FC<SidebarGroupProps> = ({
  group,
  isCollapsed = false,
  onNavigate,
}) => {
  const [isOpen, setIsOpen] = useState(group.defaultOpen ?? true);

  const toggleOpen = () => {
    if (!isCollapsed) {
      setIsOpen((prev) => !prev);
    }
  };

  return (
    <div className="py-1">
      {/* Group Header (Category Label) */}
      {!isCollapsed ? (
        <button
          onClick={toggleOpen}
          className="flex w-full items-center justify-between px-3 py-1.5 text-[10.5px] font-bold tracking-wider text-slate-400/90 uppercase hover:text-teal-300 transition-colors cursor-pointer select-none"
        >
          <span className="truncate">{group.title}</span>
          <span className="ml-1 text-slate-500">
            {isOpen ? (
              <ChevronDown className="h-3.5 w-3.5 transition-transform" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 transition-transform" />
            )}
          </span>
        </button>
      ) : (
        <div className="my-2 h-[1px] bg-white/10 mx-2" />
      )}

      {/* Group Items */}
      {(!isCollapsed ? isOpen : true) && (
        <div className={cn("space-y-0.5", !isCollapsed && "mt-0.5")}>
          {group.items.map((item) => (
            <SidebarItem
              key={item.id}
              item={item}
              isCollapsed={isCollapsed}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      )}
    </div>
  );
};

