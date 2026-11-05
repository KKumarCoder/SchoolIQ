"use client";

import React, { useState } from "react";
import { DashboardSidebar } from "./DashboardSidebar";
import { DashboardTopbar } from "./DashboardTopbar";
import { cn } from "@/lib/utils";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  // Desktop sidebar open state (default: open)
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Mobile drawer open state
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Combined toggle handler
  const handleToggleSidebar = () => {
    // If mobile screen, toggle mobile drawer
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setIsMobileOpen((prev) => !prev);
    } else {
      // Desktop: toggle desktop sidebar open/closed
      setIsSidebarOpen((prev) => !prev);
    }
  };

  const handleCloseSidebar = () => {
    setIsSidebarOpen(false);
    setIsMobileOpen(false);
  };

  const handleCloseMobile = () => {
    setIsMobileOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F4F7FC] flex font-sans antialiased text-slate-800">
      {/* Left Sidebar */}
      <DashboardSidebar
        isOpen={isSidebarOpen}
        onClose={handleCloseSidebar}
        isMobileOpen={isMobileOpen}
        onCloseMobile={handleCloseMobile}
      />

      {/* Main Content Area */}
      <div
        className={cn(
          "flex flex-col flex-1 min-h-screen transition-all duration-300 ease-in-out",
          // Adapts padding based on desktop sidebar open/close state
          isSidebarOpen ? "lg:pl-64" : "lg:pl-0"
        )}
      >
        {/* Sticky Topbar with working Hamburger toggle */}
        <DashboardTopbar onToggleSidebar={handleToggleSidebar} />

        {/* Dashboard Main View */}
        <main className="light-scrollbar flex-1 p-4 sm:p-5 lg:p-6 max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
