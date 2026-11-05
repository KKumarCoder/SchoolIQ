"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  MessageSquare,
  Building2,
  Calendar,
  Sparkles,
  Send,
  CheckCircle2,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

interface ErpQuickNavProps {
  activeModule?: "student-detail" | "employee-master" | "fee-collection" | "direct-admission" | "change-section";
}

export const ErpQuickNav: React.FC<ErpQuickNavProps> = ({ activeModule }) => {
  const pathname = usePathname();
  const [showSmsModal, setShowSmsModal] = useState(false);
  const [smsText, setSmsText] = useState("");
  const [smsSent, setSmsSent] = useState(false);

  // Determine current active module from prop or route pathname
  const current = activeModule || (
    pathname.includes("employee-master")
      ? "employee-master"
      : pathname.includes("fee")
      ? "fee-collection"
      : pathname.includes("direct-admission")
      ? "direct-admission"
      : pathname.includes("change-section")
      ? "change-section"
      : "student-detail"
  );

  const NAV_ITEMS = [
    {
      id: "student-detail",
      label: "Student Detail",
      href: "/academics/students/new",
      badge: "SIS",
    },
    {
      id: "employee-master",
      label: "Employee Master",
      href: "/staff/employee-master",
      badge: "HR",
    },
    {
      id: "fee-collection",
      label: "Fee Collection",
      href: "/finance/fees/collection",
      badge: "Cashier",
    },
    {
      id: "direct-admission",
      label: "Direct Admission",
      href: "/academics/students/direct-admission",
      badge: "New",
    },
    {
      id: "change-section",
      label: "Change Section",
      href: "/academics/students/change-section",
      badge: "Batch",
    },
  ];

  const handleSendTestSms = () => {
    if (!smsText.trim()) return;
    setSmsSent(true);
    setTimeout(() => {
      setSmsSent(false);
      setShowSmsModal(false);
      setSmsText("");
    }, 1500);
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2.5 bg-gradient-to-r from-[#00897B] via-[#00796B] to-[#00695C] text-white px-3 py-2 rounded-xl shadow-md border border-[#004D40]/30 select-none">
        {/* Left: Quick Switcher Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          {NAV_ITEMS.map((item) => {
            const isActive = current === item.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                className={`relative px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-150 flex items-center gap-1.5 cursor-pointer ${
                  isActive
                    ? "bg-white text-[#00695C] font-bold shadow-md ring-2 ring-white/50"
                    : "bg-white/10 text-white/90 hover:bg-white/20 hover:text-white"
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <span className="h-1.5 w-1.5 rounded-full bg-[#00BFA6] animate-pulse" />
                )}
              </Link>
            );
          })}
        </div>

        {/* Right: Institutional Campus & SMS Credit Indicator */}
        <div className="flex items-center gap-2.5 text-xs">
          <div className="hidden sm:flex items-center gap-1.5 bg-black/20 px-2.5 py-1 rounded-lg text-emerald-100 text-[11px] border border-white/10">
            <Building2 className="h-3 w-3 text-emerald-300 shrink-0" />
            <span className="truncate max-w-[220px]">Shree Ram Public School, CHARKHI DADRI</span>
          </div>

          <div className="flex items-center gap-1.5 bg-black/20 px-2 py-1 rounded-lg text-emerald-100 text-[11px] border border-white/10">
            <Calendar className="h-3 w-3 text-teal-300 shrink-0" />
            <span className="font-bold">2026-2027</span>
          </div>

          {/* SMS Counter Pill (Clickable) */}
          <button
            type="button"
            onClick={() => setShowSmsModal(true)}
            title="Click to view SMS gateway status & broadcast"
            className="flex items-center gap-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 px-2.5 py-1 rounded-lg border border-emerald-400/30 font-bold transition-colors cursor-pointer"
          >
            <MessageSquare className="h-3.5 w-3.5 text-emerald-300" />
            <span>SMS: 4,850</span>
          </button>
        </div>
      </div>

      {/* SMS Gateway & Quick Alert Modal */}
      <Modal
        isOpen={showSmsModal}
        onClose={() => setShowSmsModal(false)}
        title="SMS & WhatsApp Notification Gateway"
        size="md"
      >
        <div className="space-y-4 py-2 text-xs">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <span className="text-[10px] text-slate-500 font-semibold uppercase">SMS Balance</span>
              <p className="text-base font-bold text-emerald-600 mt-0.5">4,850</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <span className="text-[10px] text-slate-500 font-semibold uppercase">WhatsApp Credits</span>
              <p className="text-base font-bold text-emerald-600 mt-0.5">12,400</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <span className="text-[10px] text-slate-500 font-semibold uppercase">Gateway Status</span>
              <p className="text-base font-bold text-blue-600 mt-0.5 flex items-center justify-center gap-1">
                <Sparkles className="h-3.5 w-3.5 text-blue-500" /> Active
              </p>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-700 mb-1">
              Send Quick Broadcast to Current Student / Staff
            </label>
            <textarea
              rows={3}
              placeholder="Type message here (e.g. Admission confirmation, fee reminder, urgent notice)..."
              value={smsText}
              onChange={(e) => setSmsText(e.target.value)}
              className="w-full p-2.5 rounded-lg border border-slate-300 text-slate-800 text-xs focus:outline-hidden focus:border-teal-500"
            />
            <span className="text-[10px] text-slate-400 mt-0.5 block">
              Standard 160 character SMS count: {smsText.length} / 160
            </span>
          </div>

          {smsSent && (
            <div className="flex items-center gap-2 text-emerald-700 bg-emerald-50 p-2.5 rounded-lg border border-emerald-200 text-xs">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>Broadcast queued and dispatched successfully to parent mobile!</span>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setShowSmsModal(false)}>
              Close
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleSendTestSms}
              leftIcon={<Send className="h-3.5 w-3.5" />}
              className="bg-[#00897B] hover:bg-[#00796B] border-none text-white font-bold"
            >
              Send SMS
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};

