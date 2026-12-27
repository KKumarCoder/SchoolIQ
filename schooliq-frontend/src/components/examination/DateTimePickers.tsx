"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return "Select date";
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export const DynamicDatePicker: React.FC<{
  value: string;
  onChange: (nextDate: string) => void;
}> = ({ value, onChange }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  const initialDate = useMemo(() => {
    const parsed = value ? new Date(`${value}T00:00:00`) : new Date();
    return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  }, [value]);

  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, [open]);

  const handleOpen = () => {
    setViewYear(initialDate.getFullYear());
    setViewMonth(initialDate.getMonth());
    setOpen((o) => !o);
  };

  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells: Array<number | null> = [
    ...Array.from({ length: firstDay }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const todayIso = new Date().toISOString().slice(0, 10);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={handleOpen}
        className="no-btn-anim flex w-full items-center justify-between gap-1.5 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[10px] font-bold text-slate-800 transition hover:border-blue-400 focus:border-blue-500 dark:border-[#2A3B5F] dark:bg-[#111B30] dark:text-slate-100"
      >
        <span className="truncate">{formatDisplayDate(value)}</span>
        <Calendar className="h-3 w-3 shrink-0 text-blue-600" />
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-1.5 w-60 overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl dark:border-[#2A3B5F] dark:bg-[#0F172A]">
          {/* Month Nav */}
          <div className="mb-2 flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                if (viewMonth === 0) {
                  setViewMonth(11);
                  setViewYear((y) => y - 1);
                } else {
                  setViewMonth((m) => m - 1);
                }
              }}
              className="no-btn-anim inline-flex h-6 w-6 items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100">
              {MONTHS[viewMonth]} {viewYear}
            </span>
            <button
              type="button"
              onClick={() => {
                if (viewMonth === 11) {
                  setViewMonth(0);
                  setViewYear((y) => y + 1);
                } else {
                  setViewMonth((m) => m + 1);
                }
              }}
              className="no-btn-anim inline-flex h-6 w-6 items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Weekday Headers */}
          <div className="mb-1 grid grid-cols-7 text-center text-[9px] font-bold uppercase text-slate-400">
            {WEEKDAYS.map((d) => (
              <span key={d} className="py-0.5">
                {d}
              </span>
            ))}
          </div>

          {/* Day Grid */}
          <div className="grid grid-cols-7 gap-0.5">
            {cells.map((day, idx) => {
              if (day === null) return <span key={`e-${idx}`} />;
              const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
              const selected = iso === value;
              const isToday = iso === todayIso;
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => {
                    onChange(iso);
                    setOpen(false);
                  }}
                  className={`no-btn-anim flex h-7 w-7 items-center justify-center rounded-lg text-[10px] font-bold transition ${
                    selected
                      ? "bg-blue-600 text-white shadow-sm"
                      : isToday
                        ? "border border-blue-400 bg-blue-50 text-blue-700"
                        : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

function to24Hour(raw: string, fallback: string): string {
  const m = raw.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!m) return fallback;
  let hh = Number(m[1]);
  const mm = m[2];
  const isPm = m[3].toUpperCase() === "PM";
  if (isPm && hh < 12) hh += 12;
  if (!isPm && hh === 12) hh = 0;
  return `${String(hh).padStart(2, "0")}:${mm}`;
}

function to12Hour(hhmm: string): string {
  if (!hhmm || !hhmm.includes(":")) return "09:00 AM";
  const [hStr, mStr] = hhmm.split(":");
  let h = Number(hStr);
  const p = h >= 12 ? "PM" : "AM";
  if (h === 0) h = 12;
  else if (h > 12) h -= 12;
  return `${String(h).padStart(2, "0")}:${mStr.padStart(2, "0")} ${p}`;
}

export const DynamicTimeRangePicker: React.FC<{
  value: string;
  onChange: (nextRange: string) => void;
}> = ({ value, onChange }) => {
  const parts = (value || "").split(/[–-]/);
  const start24 = to24Hour(parts[0] || "", "09:00");
  const end24 = to24Hour(parts[1] || "", "12:00");

  return (
    <div className="flex items-center gap-1">
      <input
        type="time"
        value={start24}
        onChange={(e) => onChange(`${to12Hour(e.target.value)} – ${to12Hour(end24)}`)}
        aria-label="Start time"
        className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-1.5 py-1 text-[10px] font-bold text-slate-800 outline-none focus:border-blue-500 dark:border-[#2A3B5F] dark:bg-[#111B30] dark:text-slate-100"
      />
      <span className="text-[10px] font-bold text-slate-400">–</span>
      <input
        type="time"
        value={end24}
        onChange={(e) => onChange(`${to12Hour(start24)} – ${to12Hour(e.target.value)}`)}
        aria-label="End time"
        className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-1.5 py-1 text-[10px] font-bold text-slate-800 outline-none focus:border-blue-500 dark:border-[#2A3B5F] dark:bg-[#111B30] dark:text-slate-100"
      />
    </div>
  );
};
