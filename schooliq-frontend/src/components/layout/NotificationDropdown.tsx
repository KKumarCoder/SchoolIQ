"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Bell,
  Sparkles,
  Bus,
  CreditCard,
  Calendar,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface NotificationItem {
  id: string;
  title: string;
  desc: string;
  time: string;
  type: "fee" | "transport" | "enquiry" | "academic";
  unread: boolean;
}

const initialNotifications: NotificationItem[] = [
  {
    id: "n-1",
    title: "Fee Payment Recorded",
    desc: "₹38,500 credited for Vihaan Patel (ADM1234)",
    time: "10m ago",
    type: "fee",
    unread: true,
  },
  {
    id: "n-2",
    title: "Bus 04 Delayed",
    desc: "Traffic delay on Heritage Line - ETA +15 mins",
    time: "18m ago",
    type: "transport",
    unread: true,
  },
  {
    id: "n-3",
    title: "New Enquiry Added",
    desc: "Sunita Verma submitted admission enquiry for Class 5",
    time: "25m ago",
    type: "enquiry",
    unread: true,
  },
  {
    id: "n-4",
    title: "PTM Schedule Confirmed",
    desc: "Class 7 Parent-Teacher meeting confirmed for 01 Feb",
    time: "2h ago",
    type: "academic",
    unread: false,
  },
];

export const NotificationDropdown: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);
  const containerRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const getIcon = (type: NotificationItem["type"]) => {
    switch (type) {
      case "fee":
        return <CreditCard className="h-4 w-4 text-emerald-500" />;
      case "transport":
        return <Bus className="h-4 w-4 text-amber-500" />;
      case "enquiry":
        return <Sparkles className="h-4 w-4 text-blue-500" />;
      case "academic":
        return <Calendar className="h-4 w-4 text-purple-500" />;
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="View notifications"
        aria-expanded={isOpen}
        className="relative flex h-9 w-9 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00BFA6] opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#00BFA6] ring-2 ring-white" />
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white p-3 shadow-2xl border border-slate-100 z-50 animate-in fade-in zoom-in-95 duration-150">
          <div className="flex items-center justify-between px-2 py-1.5 border-b border-slate-100 pb-2.5">
            <div className="flex items-center gap-2">
              <h4 className="text-xs font-bold text-slate-900">Notifications</h4>
              {unreadCount > 0 && (
                <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-[#00BFA6]">
                  {unreadCount} new
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                onClick={markAllRead}
                className="text-[11px] font-semibold text-[#2563EB] hover:text-[#081B4B] transition-colors"
              >
                Mark all read
              </button>
            )}
          </div>

          <div className="divide-y divide-slate-100 my-1 max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                No notifications right now
              </div>
            ) : (
              notifications.map((item) => (
                <div
                  key={item.id}
                  className={cn(
                    "p-2.5 flex items-start gap-3 rounded-xl transition-colors hover:bg-slate-50/80",
                    item.unread && "bg-slate-50/40"
                  )}
                >
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-100/80">
                    {getIcon(item.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {item.title}
                      </p>
                      <span className="text-[10px] text-slate-400 shrink-0 ml-2">
                        {item.time}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-tight mt-0.5">
                      {item.desc}
                    </p>
                  </div>
                  {item.unread && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#00BFA6] shrink-0 mt-1.5" />
                  )}
                </div>
              ))
            )}
          </div>

          <div className="pt-2 border-t border-slate-100 text-center">
            <span className="text-[11px] font-semibold text-slate-400 hover:text-slate-600 cursor-pointer">
              View all notification history
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
