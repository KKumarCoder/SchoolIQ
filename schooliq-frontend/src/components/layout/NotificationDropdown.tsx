"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Bell,
  Clock,
  ExternalLink,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { getActiveAuthSession } from "@/services/masterAdminStore";

interface NotificationItem {
  id: string;
  title: string;
  desc: string;
  time: string;
  timestamp?: string;
  actorName?: string;
  resource?: string;
  href?: string;
  details?: Record<string, unknown> | null;
  unread: boolean;
}

function getSeenStorageKey(): string {
  const session = getActiveAuthSession();
  const userId = session?.user?.id || session?.user?.email || "anon";
  const scope = session?.tenant?.id || session?.userType || "school";
  return `schooliq_seen_notifications_${scope}_${userId}`;
}

function loadSeenSet(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(getSeenStorageKey());
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set();
  } catch {
    return new Set();
  }
}

function saveSeenIds(ids: Set<string>) {
  if (typeof window === "undefined") return;
  try {
    // Keep most recent 200 seen IDs to avoid unbounded storage growth
    const trimmed = Array.from(ids).slice(-200);
    window.localStorage.setItem(getSeenStorageKey(), JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota errors
  }
}

function formatDetailLabel(key: string): string {
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/[_-]+/g, " ")
    .replace(/^\w/, (c) => c.toUpperCase())
    .trim();
}

export const NotificationDropdown: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const isMasterAdminRoute = pathname.startsWith("/master-admin");

  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedNotification, setSelectedNotification] =
    useState<NotificationItem | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const buildNotificationsFromPayload = useCallback(
    (data: {
      items?: Array<{
        id: string;
        action: string;
        resource?: string;
        schoolName?: string;
        actorName?: string;
        details?: Record<string, unknown> | null;
        createdAt: string;
      }>;
      recentActivities?: Array<{
        id: string;
        title: string;
        description: string;
        timeAgo: string;
        timestamp?: string;
        actorName?: string;
        resource?: string;
        href?: string;
        details?: Record<string, unknown> | null;
      }>;
    }): NotificationItem[] => {
      const seenSet = loadSeenSet();
      if (isMasterAdminRoute && Array.isArray(data.items)) {
        return data.items.map(
          (item: {
            id: string;
            action: string;
            resource?: string;
            schoolName?: string;
            actorName?: string;
            details?: Record<string, unknown> | null;
            createdAt: string;
          }) => ({
            id: item.id,
            title: item.action.replace(/_/g, " "),
            desc: `${item.schoolName || "Platform"} · ${item.actorName || "Admin"}`,
            time: new Date(item.createdAt).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            }),
            timestamp: item.createdAt,
            actorName: item.actorName || "Admin",
            resource: item.resource || "AuditLog",
            href: "/master-admin/audit",
            details:
              item.details && typeof item.details === "object"
                ? item.details
                : null,
            unread: !seenSet.has(item.id),
          })
        );
      }
      if (Array.isArray(data.recentActivities)) {
        return data.recentActivities.map(
          (act: {
            id: string;
            title: string;
            description: string;
            timeAgo: string;
            timestamp?: string;
            actorName?: string;
            resource?: string;
            href?: string;
            details?: Record<string, unknown> | null;
          }) => ({
            id: act.id,
            title: act.title,
            desc: act.description,
            time: act.timeAgo,
            timestamp: act.timestamp,
            actorName: act.actorName,
            resource: act.resource,
            href: act.href || "/",
            details:
              act.details && typeof act.details === "object"
                ? act.details
                : null,
            unread: !seenSet.has(act.id),
          })
        );
      }
      return [];
    },
    [isMasterAdminRoute]
  );

  useEffect(() => {
    const session = getActiveAuthSession();
    if (!session.isAuthenticated) return;

    let active = true;
    const endpoint = isMasterAdminRoute
      ? "/api/master/audit-logs?limit=15"
      : "/api/school/dashboard/overview";

    const loadOnce = () => {
      fetch(endpoint, { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!active || !data?.success) return;
          setNotifications(buildNotificationsFromPayload(data));
          setLoading(false);
        })
        .catch(() => {
          if (active) setLoading(false);
        });
    };

    loadOnce();
    const poll = setInterval(loadOnce, 30000);
    return () => {
      active = false;
      clearInterval(poll);
    };
  }, [isMasterAdminRoute, buildNotificationsFromPayload]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const markIdsRead = (ids: string[]) => {
    if (ids.length === 0) return;
    const seen = loadSeenSet();
    for (const id of ids) seen.add(id);
    saveSeenIds(seen);
    const idSet = new Set(ids);
    setNotifications((prev) =>
      prev.map((n) => (idSet.has(n.id) ? { ...n, unread: false } : n))
    );
  };

  const markAllRead = () => {
    markIdsRead(notifications.map((n) => n.id));
  };

  const handleOpenNotification = (item: NotificationItem) => {
    markIdsRead([item.id]);
    setIsOpen(false);
    setSelectedNotification({ ...item, unread: false });
  };

  const detailEntries = selectedNotification?.details
    ? Object.entries(selectedNotification.details).filter(
        ([, val]) => val !== null && val !== undefined && String(val).trim() !== ""
      )
    : [];

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="View notifications"
        aria-expanded={isOpen}
        className="relative flex h-8.5 w-8.5 sm:h-9 sm:w-9 items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex min-w-[18px] h-[18px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white ring-2 ring-white dark:ring-slate-900 shadow-xs">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute -right-10 sm:right-0 mt-2 w-[min(22rem,calc(100vw-1.5rem))] sm:w-96 rounded-2xl bg-white dark:bg-[#111B30] p-3 shadow-2xl border border-slate-100 dark:border-[#253456] z-50 animate-in fade-in zoom-in-95 duration-150">
          <div className="flex items-center justify-between px-2 py-1.5 border-b border-slate-100 dark:border-[#253456] pb-2.5">
            <div className="flex items-center gap-2">
              <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                Activity &amp; Alerts
              </h4>
              {unreadCount > 0 && (
                <span className="rounded-full bg-red-50 dark:bg-red-500/20 px-2 py-0.5 text-[10px] font-bold text-red-600 dark:text-red-300">
                  {unreadCount} unread
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="text-[11px] font-semibold text-[#2563EB] dark:text-sky-400 hover:text-[#081B4B] dark:hover:text-sky-300 transition-colors cursor-pointer"
              >
                Mark all read
              </button>
            )}
          </div>

          <div className="divide-y divide-slate-100 dark:divide-[#253456] my-1 max-h-80 overflow-y-auto">
            {loading ? (
              <div className="py-6 text-center text-xs text-slate-400">
                Loading database events...
              </div>
            ) : notifications.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                No recent backend alerts or activity logs.
              </div>
            ) : (
              notifications.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleOpenNotification(item)}
                  className={cn(
                    "w-full text-left p-2.5 flex items-start gap-3 rounded-xl transition-colors hover:bg-slate-50 dark:hover:bg-[#182542] cursor-pointer",
                    item.unread && "bg-red-50/40 dark:bg-red-500/10"
                  )}
                >
                  <div className="relative mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-sky-400">
                    {isMasterAdminRoute ? (
                      <ShieldCheck className="h-4 w-4" />
                    ) : (
                      <Activity className="h-4 w-4" />
                    )}
                    {item.unread ? (
                      <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-red-600 ring-2 ring-white dark:ring-[#111B30]" />
                    ) : null}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                        {item.title}
                      </p>
                      <span className="text-[10px] text-slate-400 shrink-0">
                        {item.time}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5 truncate">
                      {item.desc}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}

      {/* Notification Detail Modal */}
      {selectedNotification ? (
        <Modal
          isOpen={Boolean(selectedNotification)}
          onClose={() => setSelectedNotification(null)}
          size="md"
          title={selectedNotification.title}
          description={selectedNotification.desc}
        >
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-[#253456] bg-slate-50 dark:bg-[#0B1222] px-3.5 py-2.5">
              <div className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-200">
                <UserCheck className="h-4 w-4 text-blue-600 dark:text-sky-400" />
                <span>{selectedNotification.actorName || "System"}</span>
                {selectedNotification.resource ? (
                  <span className="rounded bg-slate-200/70 dark:bg-[#182542] px-1.5 py-0.5 text-[10px] font-bold text-slate-600 dark:text-slate-300">
                    {selectedNotification.resource}
                  </span>
                ) : null}
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                <Clock className="h-3.5 w-3.5" />
                {selectedNotification.time}
              </span>
            </div>

            {detailEntries.length > 0 ? (
              <div className="rounded-xl border border-slate-200 dark:border-[#253456] bg-white dark:bg-[#111B30] divide-y divide-slate-100 dark:divide-[#253456]">
                {detailEntries.map(([key, val]) => (
                  <div
                    key={key}
                    className="flex items-start justify-between gap-3 px-3.5 py-2"
                  >
                    <span className="font-semibold text-slate-500 dark:text-slate-400 shrink-0">
                      {formatDetailLabel(key)}
                    </span>
                    <span className="text-right font-medium text-slate-900 dark:text-slate-100 break-all">
                      {typeof val === "object" ? JSON.stringify(val) : String(val)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-200 dark:border-[#253456] p-4 text-center text-slate-500 dark:text-slate-400">
                Activity logged cleanly in audit trail.
              </div>
            )}

            <div className="flex items-center justify-end gap-2 border-t border-slate-100 dark:border-[#253456] pt-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSelectedNotification(null)}
              >
                Close
              </Button>
              {selectedNotification.href && selectedNotification.href !== "/" ? (
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    const target = selectedNotification.href!;
                    setSelectedNotification(null);
                    router.push(target);
                  }}
                  leftIcon={<ExternalLink className="h-3.5 w-3.5" />}
                >
                  Open Module
                </Button>
              ) : null}
            </div>
          </div>
        </Modal>
      ) : null}
    </div>
  );
};
