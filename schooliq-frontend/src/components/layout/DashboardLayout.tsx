"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { DashboardSidebar } from "./DashboardSidebar";
import { DashboardTopbar } from "./DashboardTopbar";
import { cn } from "@/lib/utils";
import { syncAuthSessionFromServer } from "@/services/masterAdminStore";
import { getRoleLabel, isPathAllowedForRole } from "@/lib/rbac";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();
  // Desktop sidebar open state (default: open)
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Mobile drawer open state
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Verified role access state
  const [isAuthorized, setIsAuthorized] = useState(true);
  const [verifiedRole, setVerifiedRole] = useState<string | null>(null);

  // Authoritatively verify session cookie with backend /api/auth/me on mount
  useEffect(() => {
    let active = true;
    const verify = async () => {
      const session = await syncAuthSessionFromServer();
      if (!active) return;
      if (!session || !session.isAuthenticated) {
        const isMaster = pathname.startsWith("/master-admin");
        router.replace(isMaster ? "/master-admin/login" : "/");
        return;
      }
      const role = session.user?.role || null;
      setVerifiedRole(role);
      setIsAuthorized(isPathAllowedForRole(role, session.userType, pathname));
    };
    void verify();
    return () => {
      active = false;
    };
  }, [pathname, router]);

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
          {isAuthorized ? (
            children
          ) : (
            <div className="max-w-lg mx-auto mt-14 rounded-2xl bg-white border border-rose-200 p-7 text-center shadow-sm space-y-3">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                <ShieldAlert className="h-6 w-6" />
              </div>
              <h2 className="text-lg font-bold text-slate-900">Access Restricted</h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                Your current role ({getRoleLabel(verifiedRole)}) does not have permission to view{" "}
                <span className="font-mono text-slate-700">{pathname}</span>.
              </p>
              <div className="pt-2">
                <Link
                  href="/"
                  className="inline-flex items-center justify-center rounded-xl bg-[#081B4B] px-4 py-2 text-xs font-bold text-white hover:bg-[#0f2766]"
                >
                  Return to My Workspace
                </Link>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
