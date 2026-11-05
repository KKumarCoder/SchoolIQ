"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Users,
  ArrowRight,
  Info,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { AttendanceNav } from "@/components/attendance/AttendanceNav";

interface CalendarDayData {
  dayNumber: number;
  dateStr: string;
  isCurrentMonth: boolean;
  isSunday: boolean;
  isHoliday?: boolean;
  holidayTitle?: string;
  studentAttendanceRate?: number;
  totalPresent?: number;
  totalAbsent?: number;
  totalOnLeave?: number;
  lateArrivals?: number;
  statusColor?: "emerald" | "amber" | "rose" | "purple" | "slate";
}

// 35 days grid for November 2026 (Nov 1 is Sunday)
const NOVEMBER_2026_DAYS: CalendarDayData[] = [
  { dayNumber: 1, dateStr: "2026-11-01", isCurrentMonth: true, isSunday: true, statusColor: "slate" },
  { dayNumber: 2, dateStr: "2026-11-02", isCurrentMonth: true, isSunday: false, studentAttendanceRate: 95.8, totalPresent: 1360, totalAbsent: 42, totalOnLeave: 18, lateArrivals: 14, statusColor: "emerald" },
  { dayNumber: 3, dateStr: "2026-11-03", isCurrentMonth: true, isSunday: false, studentAttendanceRate: 94.2, totalPresent: 1338, totalAbsent: 62, totalOnLeave: 20, lateArrivals: 18, statusColor: "emerald" },
  { dayNumber: 4, dateStr: "2026-11-04", isCurrentMonth: true, isSunday: false, studentAttendanceRate: 95.1, totalPresent: 1350, totalAbsent: 52, totalOnLeave: 18, lateArrivals: 11, statusColor: "emerald" },
  { dayNumber: 5, dateStr: "2026-11-05", isCurrentMonth: true, isSunday: false, studentAttendanceRate: 94.9, totalPresent: 1348, totalAbsent: 54, totalOnLeave: 18, lateArrivals: 16, statusColor: "emerald" },
  { dayNumber: 6, dateStr: "2026-11-06", isCurrentMonth: true, isSunday: false, studentAttendanceRate: 92.4, totalPresent: 1312, totalAbsent: 88, totalOnLeave: 20, lateArrivals: 22, statusColor: "amber" },
  { dayNumber: 7, dateStr: "2026-11-07", isCurrentMonth: true, isSunday: false, studentAttendanceRate: 91.0, totalPresent: 1292, totalAbsent: 108, totalOnLeave: 20, lateArrivals: 25, statusColor: "amber" },
  { dayNumber: 8, dateStr: "2026-11-08", isCurrentMonth: true, isSunday: true, statusColor: "slate" },
  { dayNumber: 9, dateStr: "2026-11-09", isCurrentMonth: true, isSunday: false, studentAttendanceRate: 96.1, totalPresent: 1365, totalAbsent: 39, totalOnLeave: 16, lateArrivals: 9, statusColor: "emerald" },
  { dayNumber: 10, dateStr: "2026-11-10", isCurrentMonth: true, isSunday: false, studentAttendanceRate: 95.4, totalPresent: 1355, totalAbsent: 48, totalOnLeave: 17, lateArrivals: 12, statusColor: "emerald" },
  { dayNumber: 11, dateStr: "2026-11-11", isCurrentMonth: true, isSunday: false, studentAttendanceRate: 88.5, totalPresent: 1256, totalAbsent: 142, totalOnLeave: 22, lateArrivals: 31, statusColor: "rose" },
  { dayNumber: 12, dateStr: "2026-11-12", isCurrentMonth: true, isSunday: false, studentAttendanceRate: 94.7, totalPresent: 1345, totalAbsent: 57, totalOnLeave: 18, lateArrivals: 14, statusColor: "emerald" },
  { dayNumber: 13, dateStr: "2026-11-13", isCurrentMonth: true, isSunday: false, studentAttendanceRate: 93.8, totalPresent: 1332, totalAbsent: 68, totalOnLeave: 20, lateArrivals: 19, statusColor: "emerald" },
  { dayNumber: 14, dateStr: "2026-11-14", isCurrentMonth: true, isSunday: false, isHoliday: true, holidayTitle: "Children's Day & Diwali Eve", statusColor: "purple" },
  { dayNumber: 15, dateStr: "2026-11-15", isCurrentMonth: true, isSunday: true, isHoliday: true, holidayTitle: "Diwali Festivities", statusColor: "purple" },
  { dayNumber: 16, dateStr: "2026-11-16", isCurrentMonth: true, isSunday: false, studentAttendanceRate: 93.2, totalPresent: 1324, totalAbsent: 76, totalOnLeave: 20, lateArrivals: 23, statusColor: "emerald" },
  { dayNumber: 17, dateStr: "2026-11-17", isCurrentMonth: true, isSunday: false, studentAttendanceRate: 94.8, totalPresent: 1346, totalAbsent: 56, totalOnLeave: 18, lateArrivals: 15, statusColor: "emerald" },
  { dayNumber: 18, dateStr: "2026-11-18", isCurrentMonth: true, isSunday: false, studentAttendanceRate: 95.0, totalPresent: 1349, totalAbsent: 53, totalOnLeave: 18, lateArrivals: 13, statusColor: "emerald" },
  { dayNumber: 19, dateStr: "2026-11-19", isCurrentMonth: true, isSunday: false, studentAttendanceRate: 94.6, totalPresent: 1343, totalAbsent: 58, totalOnLeave: 19, lateArrivals: 16, statusColor: "emerald" },
  { dayNumber: 20, dateStr: "2026-11-20", isCurrentMonth: true, isSunday: false, studentAttendanceRate: 92.0, totalPresent: 1306, totalAbsent: 94, totalOnLeave: 20, lateArrivals: 24, statusColor: "amber" },
  { dayNumber: 21, dateStr: "2026-11-21", isCurrentMonth: true, isSunday: false, studentAttendanceRate: 90.5, totalPresent: 1285, totalAbsent: 115, totalOnLeave: 20, lateArrivals: 28, statusColor: "amber" },
  { dayNumber: 22, dateStr: "2026-11-22", isCurrentMonth: true, isSunday: true, statusColor: "slate" },
  { dayNumber: 23, dateStr: "2026-11-23", isCurrentMonth: true, isSunday: false, studentAttendanceRate: 95.2, totalPresent: 1352, totalAbsent: 50, totalOnLeave: 18, lateArrivals: 12, statusColor: "emerald" },
  { dayNumber: 24, dateStr: "2026-11-24", isCurrentMonth: true, isSunday: false, isHoliday: true, holidayTitle: "Guru Tegh Bahadur Martyrdom Day", statusColor: "purple" },
  { dayNumber: 25, dateStr: "2026-11-25", isCurrentMonth: true, isSunday: false, studentAttendanceRate: 94.0, totalPresent: 1335, totalAbsent: 65, totalOnLeave: 20, lateArrivals: 17, statusColor: "emerald" },
  { dayNumber: 26, dateStr: "2026-11-26", isCurrentMonth: true, isSunday: false, studentAttendanceRate: 95.5, totalPresent: 1356, totalAbsent: 47, totalOnLeave: 17, lateArrivals: 10, statusColor: "emerald" },
  { dayNumber: 27, dateStr: "2026-11-27", isCurrentMonth: true, isSunday: false, studentAttendanceRate: 93.9, totalPresent: 1333, totalAbsent: 68, totalOnLeave: 19, lateArrivals: 20, statusColor: "emerald" },
  { dayNumber: 28, dateStr: "2026-11-28", isCurrentMonth: true, isSunday: false, studentAttendanceRate: 91.8, totalPresent: 1304, totalAbsent: 96, totalOnLeave: 20, lateArrivals: 26, statusColor: "amber" },
  { dayNumber: 29, dateStr: "2026-11-29", isCurrentMonth: true, isSunday: true, statusColor: "slate" },
  { dayNumber: 30, dateStr: "2026-11-30", isCurrentMonth: true, isSunday: false, studentAttendanceRate: 95.8, totalPresent: 1360, totalAbsent: 43, totalOnLeave: 17, lateArrivals: 11, statusColor: "emerald" },
  // Pad remaining to 35
  { dayNumber: 1, dateStr: "2026-12-01", isCurrentMonth: false, isSunday: false, statusColor: "slate" },
  { dayNumber: 2, dateStr: "2026-12-02", isCurrentMonth: false, isSunday: false, statusColor: "slate" },
  { dayNumber: 3, dateStr: "2026-12-03", isCurrentMonth: false, isSunday: false, statusColor: "slate" },
  { dayNumber: 4, dateStr: "2026-12-04", isCurrentMonth: false, isSunday: false, statusColor: "slate" },
  { dayNumber: 5, dateStr: "2026-12-05", isCurrentMonth: false, isSunday: false, statusColor: "slate" },
];

export const AttendanceCalendarView: React.FC = () => {
  const [selectedScope, setSelectedScope] = useState<"school" | "staff">("school");
  const [selectedDay, setSelectedDay] = useState<CalendarDayData>(NOVEMBER_2026_DAYS[4]); // Nov 5 (Today)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance Calendar"
        subtitle="Institutional attendance calendar, holiday schedule, working days registry, and day-by-day telemetry."
        breadcrumbs={[
          { label: "Attendance", href: "/attendance" },
          { label: "Calendar" },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <div className="flex items-center bg-slate-100 rounded-lg p-1 text-xs">
              <button
                onClick={() => setSelectedScope("school")}
                className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
                  selectedScope === "school" ? "bg-white text-blue-600 shadow-xs" : "text-slate-600"
                }`}
              >
                School-Wide Turnout
              </button>
              <button
                onClick={() => setSelectedScope("staff")}
                className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
                  selectedScope === "staff" ? "bg-white text-blue-600 shadow-xs" : "text-slate-600"
                }`}
              >
                Staff Turnout
              </button>
            </div>
          </div>
        }
      />

      <AttendanceNav />

      {/* Main Grid & Side Details Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar Left Column (2 Cols) */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="border border-slate-200/80 bg-white shadow-xs">
            {/* Calendar Month Header */}
            <CardHeader className="p-4 border-b border-slate-100 flex flex-row items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                  <CalendarIcon className="w-5 h-5" />
                </div>
                <div>
                  <CardTitle className="text-base font-bold text-slate-900">
                    November 2026
                  </CardTitle>
                  <p className="text-xs text-slate-500">
                    23 Working Days • 3 Gazetted Holidays • 4 Sundays
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <Button variant="outline" size="sm" className="h-8 w-8 p-0">
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="text-xs font-semibold text-slate-700 px-2">Today: Nov 5</span>
                <Button variant="outline" size="sm" className="h-8 w-8 p-0">
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>

            {/* Days of Week Header */}
            <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50/70 text-center text-xs font-semibold text-slate-600 py-2">
              <span className="text-rose-600">Sun</span>
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span className="text-slate-600">Sat</span>
            </div>

            {/* 35 Calendar Cells */}
            <div className="grid grid-cols-7 gap-px bg-slate-200">
              {NOVEMBER_2026_DAYS.map((day, idx) => {
                const isSelected = selectedDay.dateStr === day.dateStr && day.isCurrentMonth;
                const isToday = day.dateStr === "2026-11-05";

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => day.isCurrentMonth && setSelectedDay(day)}
                    disabled={!day.isCurrentMonth}
                    className={`min-h-[92px] p-2 text-left transition-colors relative flex flex-col justify-between ${
                      !day.isCurrentMonth
                        ? "bg-slate-50/50 text-slate-300 cursor-not-allowed"
                        : isSelected
                        ? "bg-blue-50/80 ring-2 ring-inset ring-blue-600"
                        : "bg-white hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center ${
                          isToday
                            ? "bg-blue-600 text-white"
                            : day.isSunday
                            ? "text-rose-600"
                            : "text-slate-800"
                        }`}
                      >
                        {day.dayNumber}
                      </span>

                      {isToday && (
                        <span className="text-[9px] font-bold text-blue-700 bg-blue-100 px-1.5 py-0.2 rounded">
                          TODAY
                        </span>
                      )}
                    </div>

                    {/* Content inside cell */}
                    {day.isCurrentMonth && (
                      <div className="mt-1 space-y-0.5">
                        {day.isHoliday ? (
                          <div className="text-[10px] font-semibold text-purple-700 bg-purple-50 px-1 py-0.5 rounded leading-tight line-clamp-2">
                            {day.holidayTitle}
                          </div>
                        ) : day.isSunday ? (
                          <div className="text-[10px] text-slate-400 font-medium">Sunday</div>
                        ) : (
                          <>
                            <div className="flex items-center justify-between text-[11px]">
                              <span
                                className={`font-bold ${
                                  day.statusColor === "emerald"
                                    ? "text-emerald-700"
                                    : day.statusColor === "amber"
                                    ? "text-amber-700"
                                    : "text-rose-700"
                                }`}
                              >
                                {day.studentAttendanceRate}%
                              </span>
                              <span className="text-[10px] text-slate-400">
                                {day.totalAbsent} abs
                              </span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-1 overflow-hidden">
                              <div
                                className={`h-full ${
                                  day.statusColor === "emerald"
                                    ? "bg-emerald-500"
                                    : day.statusColor === "amber"
                                    ? "bg-amber-500"
                                    : "bg-rose-500"
                                }`}
                                style={{ width: `${day.studentAttendanceRate}%` }}
                              />
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Color Legend */}
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 px-1">
            <span className="flex items-center gap-1.5 font-medium">
              <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" />
              High Turnout (&gt;93%)
            </span>
            <span className="flex items-center gap-1.5 font-medium">
              <span className="w-3 h-3 rounded-full bg-amber-500 inline-block" />
              Moderate Turnout (90-93%)
            </span>
            <span className="flex items-center gap-1.5 font-medium">
              <span className="w-3 h-3 rounded-full bg-rose-500 inline-block" />
              Low Turnout (&lt;90%)
            </span>
            <span className="flex items-center gap-1.5 font-medium">
              <span className="w-3 h-3 rounded-full bg-purple-500 inline-block" />
              Gazetted Holiday
            </span>
          </div>
        </div>

        {/* Right Column: Selected Date Telemetry & Details Card */}
        <div className="space-y-4">
          <Card className="border border-slate-200/80 bg-white shadow-xs">
            <CardHeader className="p-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-bold text-slate-900">
                  Daily Telemetry Breakdown
                </CardTitle>
                <span className="text-xs font-mono font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                  {selectedDay.dateStr}
                </span>
              </div>
            </CardHeader>

            <CardContent className="p-4 space-y-4">
              {selectedDay.isHoliday ? (
                <div className="p-4 rounded-xl bg-purple-50 border border-purple-200 text-center space-y-2">
                  <div className="text-2xl font-bold text-purple-900">{selectedDay.holidayTitle}</div>
                  <p className="text-xs text-purple-700">
                    School is officially closed. No biometric roll call or attendance penalties apply on this date.
                  </p>
                </div>
              ) : selectedDay.isSunday ? (
                <div className="p-4 rounded-xl bg-slate-100 border border-slate-200 text-center space-y-2">
                  <div className="text-lg font-bold text-slate-800">Sunday — Weekend Off</div>
                  <p className="text-xs text-slate-500">
                    Non-instructional weekend recess.
                  </p>
                </div>
              ) : (
                <>
                  {/* Big Turnout Card */}
                  <div className="p-4 rounded-xl bg-gradient-to-br from-slate-900 to-[#081B4B] text-white">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-300 font-medium uppercase tracking-wider">
                        Turnout Percentage
                      </span>
                      <span className="text-xs bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-semibold">
                        Working Day
                      </span>
                    </div>
                    <div className="text-3xl font-extrabold mt-1 text-white">
                      {selectedDay.studentAttendanceRate}%
                    </div>
                    <div className="text-xs text-slate-300 mt-1">
                      {selectedDay.totalPresent} students marked present out of 1,420
                    </div>
                  </div>

                  {/* 4 Stats Grid */}
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div className="p-3 rounded-lg border border-emerald-100 bg-emerald-50/50">
                      <div className="text-slate-500 font-medium">Present Students</div>
                      <div className="text-lg font-bold text-emerald-700 mt-0.5">
                        {selectedDay.totalPresent}
                      </div>
                    </div>

                    <div className="p-3 rounded-lg border border-rose-100 bg-rose-50/50">
                      <div className="text-slate-500 font-medium">Absentees</div>
                      <div className="text-lg font-bold text-rose-700 mt-0.5">
                        {selectedDay.totalAbsent}
                      </div>
                    </div>

                    <div className="p-3 rounded-lg border border-blue-100 bg-blue-50/50">
                      <div className="text-slate-500 font-medium">Approved Leaves</div>
                      <div className="text-lg font-bold text-blue-700 mt-0.5">
                        {selectedDay.totalOnLeave}
                      </div>
                    </div>

                    <div className="p-3 rounded-lg border border-amber-100 bg-amber-50/50">
                      <div className="text-slate-500 font-medium">Late Arrivals</div>
                      <div className="text-lg font-bold text-amber-700 mt-0.5">
                        {selectedDay.lateArrivals}
                      </div>
                    </div>
                  </div>

                  {/* Quick Action Link */}
                  <div className="pt-2 border-t border-slate-100">
                    <Link
                      href="/attendance/students"
                      className="w-full flex items-center justify-between p-2.5 rounded-lg border border-slate-200 hover:border-blue-500 hover:bg-blue-50/50 transition-colors text-xs font-semibold text-slate-800 hover:text-blue-700"
                    >
                      <span className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-blue-600" />
                        Open Student Roll Call
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Quick Informational card */}
          <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-xl text-xs text-blue-900 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold block mb-0.5">Automated Biometric Sync Active</span>
              RFID turnstiles at Gate 1 and Gate 2 continuously transmit check-in events. Evening muster reconciliation occurs at 04:30 PM.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

