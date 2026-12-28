"use client";

import React from "react";
import { Bus, MapPin, ShieldCheck, Clock, Phone } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";

export default function ParentBusTrackingPage() {
  return (
    <DashboardLayout>
      <div className="mx-auto max-w-lg space-y-4 px-3 py-4">
        <div className="rounded-2xl bg-gradient-to-r from-[#06345C] to-[#087E91] p-5 text-white shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
              <Bus className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold">My Child&apos;s Transport</h1>
              <p className="text-xs text-sky-100">Live bus status &amp; boarding alerts</p>
            </div>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-[#EAF2FF] shadow-xs dark:border-slate-700 dark:bg-[#0D1A33]">
          <iframe
            title="Parent Bus Tracking Map"
            src="https://www.openstreetmap.org/export/embed.html?bbox=76.2053%2C28.5321%2C76.3253%2C28.6521&layer=mapnik"
            className="h-[300px] w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          <div className="pointer-events-none absolute bottom-3 left-3 right-3">
            <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white/95 px-3 py-2 text-xs shadow-md backdrop-blur-sm dark:border-slate-700 dark:bg-[#112240]/95">
              <MapPin className="h-4 w-4 shrink-0 text-[#06345C] dark:text-sky-400" />
              <span className="font-bold text-[#06345C] dark:text-white">
                No Active Trip • Waiting for Bus GPS
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-[#112240]">
            <ShieldCheck className="mx-auto h-4 w-4 text-emerald-600" />
            <p className="mt-1 text-[10px] font-bold text-slate-600 dark:text-slate-300">
              Verified Access
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-[#112240]">
            <Clock className="mx-auto h-4 w-4 text-blue-600" />
            <p className="mt-1 text-[10px] font-bold text-slate-600 dark:text-slate-300">
              Live ETA
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-[#112240]">
            <Phone className="mx-auto h-4 w-4 text-[#087E91]" />
            <p className="mt-1 text-[10px] font-bold text-slate-600 dark:text-slate-300">
              Driver Call
            </p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
