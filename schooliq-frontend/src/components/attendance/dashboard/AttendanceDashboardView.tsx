"use client";

import React from "react";
import Link from "next/link";
import {
  Users,
  GraduationCap,
  CalendarCheck2,
  Clock,
  AlertTriangle,
  FileText,
  Calendar,
  Sparkles,
  ChevronRight,
  ArrowUpRight,
  UserCheck,
  UserX,
  Plus,
  ScanLine,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { AttendanceNav } from "@/components/attendance/AttendanceNav";
import {
  MOCK_ATTENDANCE_KPIS,
  MOCK_DAILY_ATTENDANCE_TREND,
  MOCK_CLASSWISE_ATTENDANCE_CHART,
  MOCK_ATTENDANCE_DISTRIBUTION_PIE,
  MOCK_ATTENDANCE_ALERTS,
  MOCK_STUDENT_LEAVES,
} from "@/data/attendance/mockData";

export const AttendanceDashboardView: React.FC = () => {
  const kpis = MOCK_ATTENDANCE_KPIS;
  const recentAlerts = MOCK_ATTENDANCE_ALERTS.slice(0, 3);
  const pendingLeaves = MOCK_STUDENT_LEAVES.filter((l) => l.status === "Pending");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance Command Center"
        subtitle="Real-time biometric telemetry, RFID gate sync, daily attendance registers, and CBSE compliance monitoring."
        badge={
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-[#00BFA6] text-xs font-bold shadow-2xs">
            <Sparkles className="h-3.5 w-3.5" /> Biometric &amp; RFID Live Synchronized
          </span>
        }
        actions={
          <div className="flex items-center gap-2">
            <Button
              href="/attendance/kiosk"
              variant="outline"
              size="sm"
              className="bg-teal-50 text-teal-800 border-teal-200 hover:bg-teal-100"
            >
              <ScanLine className="h-4 w-4 mr-1.5 text-teal-600" /> Gate Scanner Kiosk
            </Button>
            <Button href="/attendance/register" variant="outline" size="sm">
              <Calendar className="h-4 w-4 mr-1.5 text-slate-500" /> View Register
            </Button>
            <Button href="/attendance/students" variant="primary" size="sm">
              <Plus className="h-4 w-4 mr-1.5" /> Take Student Attendance
            </Button>
          </div>
        }
      />

      {/* Sub Navigation */}
      <AttendanceNav />

      {/* 8 Primary KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* 1. Total Students */}
        <Card className="border-slate-200/90 shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Total Enrolled Students
              </p>
              <p className="text-2xl font-black text-slate-900 mt-0.5">
                {kpis.totalStudents.toLocaleString()}
              </p>
              <div className="flex items-center gap-1 mt-1 text-[11px] text-slate-500">
                <span>38 Sections Active</span>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-blue-50 text-blue-600">
              <Users className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        {/* 2. Students Present Today */}
        <Card className="border-slate-200/90 shadow-2xs bg-emerald-50/10">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Students Present Today
              </p>
              <p className="text-2xl font-black text-emerald-600 mt-0.5">
                {kpis.studentsPresentToday.toLocaleString()}
              </p>
              <div className="flex items-center gap-1 mt-1 text-[11px] font-bold text-emerald-700">
                <ArrowUpRight className="h-3 w-3" />
                <span>{kpis.studentAttendanceRate}% Rate</span>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600">
              <UserCheck className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        {/* 3. Students Absent Today */}
        <Card className="border-slate-200/90 shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Students Absent
              </p>
              <p className="text-2xl font-black text-rose-600 mt-0.5">{kpis.studentsAbsentToday}</p>
              <div className="flex items-center gap-1 mt-1 text-[11px] text-slate-500">
                <span>3.8% Absenteeism</span>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-rose-50 text-rose-600">
              <UserX className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        {/* 4. Students on Leave */}
        <Card className="border-slate-200/90 shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Approved Leaves
              </p>
              <p className="text-2xl font-black text-blue-600 mt-0.5">
                {kpis.studentsOnLeaveToday}
              </p>
              <div className="flex items-center gap-1 mt-1 text-[11px] text-slate-500">
                <span>Medical &amp; Sports</span>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-blue-50 text-blue-600">
              <FileText className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        {/* 5. Staff Present Today */}
        <Card className="border-slate-200/90 shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Staff Present Today
              </p>
              <p className="text-2xl font-black text-slate-900 mt-0.5">
                {kpis.staffPresentToday} / {kpis.totalStaff}
              </p>
              <div className="flex items-center gap-1 mt-1 text-[11px] font-bold text-emerald-700">
                <ArrowUpRight className="h-3 w-3" />
                <span>{kpis.staffAttendanceRate}% Faculty</span>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-teal-50 text-[#00BFA6]">
              <GraduationCap className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        {/* 6. Staff Absent */}
        <Card className="border-slate-200/90 shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Staff Absent
              </p>
              <p className="text-2xl font-black text-rose-600 mt-0.5">{kpis.staffAbsentToday}</p>
              <div className="flex items-center gap-1 mt-1 text-[11px] text-slate-500">
                <span>Substitution active</span>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 text-amber-600">
              <Clock className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        {/* 7. Pending Leave Approvals */}
        <Card className="border-slate-200/90 shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Pending Leave Approvals
              </p>
              <p className="text-2xl font-black text-amber-600 mt-0.5">
                {kpis.pendingLeaveApprovals}
              </p>
              <div className="flex items-center gap-1 mt-1 text-[11px] text-amber-700 font-semibold">
                <span>Requires action</span>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 text-amber-600">
              <CalendarCheck2 className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        {/* 8. Active Alerts */}
        <Card className="border-slate-200/90 shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Attendance At-Risk (&lt;75%)
              </p>
              <p className="text-2xl font-black text-rose-600 mt-0.5">
                {kpis.activeLowAttendanceAlerts}
              </p>
              <div className="flex items-center gap-1 mt-1 text-[11px] text-rose-700 font-semibold">
                <span>CBSE SARAS Alert</span>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-rose-50 text-rose-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row: Daily Trend & Class-wise comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 cols: Daily Attendance Pacing (Student vs Staff Area Chart) */}
        <Card className="lg:col-span-2 border-slate-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-base font-bold text-slate-900">
                Daily Attendance Trend (Students vs. Faculty)
              </CardTitle>
              <p className="text-xs text-slate-500 mt-0.5">
                7-day rolling biometric &amp; class register attendance percentages.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600" /> Students
              </span>
              <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                <span className="w-2.5 h-2.5 rounded-full bg-[#00BFA6]" /> Staff
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={MOCK_DAILY_ATTENDANCE_TREND}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorStudents" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="colorStaff" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00BFA6" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#00BFA6" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#64748b" }} />
                  <YAxis domain={[90, 100]} tick={{ fontSize: 11, fill: "#64748b" }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#081B4B",
                      border: "none",
                      borderRadius: "8px",
                      color: "#fff",
                      fontSize: "12px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="studentRate"
                    stroke="#2563EB"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorStudents)"
                    name="Student Rate (%)"
                  />
                  <Area
                    type="monotone"
                    dataKey="staffRate"
                    stroke="#00BFA6"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorStaff)"
                    name="Staff Rate (%)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Right col: Attendance Distribution Pie */}
        <Card className="border-slate-200">
          <CardHeader>
            <CardTitle className="text-base font-bold text-slate-900">
              Today&apos;s Status Breakdown
            </CardTitle>
            <p className="text-xs text-slate-500 mt-0.5">
              1,420 Enrolled Students (Session 2026-2027)
            </p>
          </CardHeader>
          <CardContent>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={MOCK_ATTENDANCE_DISTRIBUTION_PIE}
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {MOCK_ATTENDANCE_DISTRIBUTION_PIE.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 pt-2 border-t border-slate-100">
              {MOCK_ATTENDANCE_DISTRIBUTION_PIE.map((item) => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="font-medium text-slate-700">{item.name}</span>
                  </div>
                  <span className="font-bold text-slate-900">
                    {item.value} ({Math.round((item.value / kpis.totalStudents) * 100)}%)
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Class-wise Bar Chart */}
      <Card className="border-slate-200">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <CardTitle className="text-base font-bold text-slate-900">
              Class-wise Attendance Rates (Grades 1 to 12)
            </CardTitle>
            <p className="text-xs text-slate-500 mt-0.5">
              Target benchmark: &gt;95% | Statutory Minimum: 75%
            </p>
          </div>
          <Button href="/attendance/reports" variant="ghost" size="sm" className="text-xs text-blue-600">
            View Analytics <ChevronRight className="h-3.5 w-3.5 ml-1" />
          </Button>
        </CardHeader>
        <CardContent>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={MOCK_CLASSWISE_ATTENDANCE_CHART}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="class" tick={{ fontSize: 11, fill: "#64748b" }} />
                <YAxis domain={[85, 100]} tick={{ fontSize: 11, fill: "#64748b" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#081B4B",
                    border: "none",
                    borderRadius: "8px",
                    color: "#fff",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="rate" fill="#2563EB" radius={[4, 4, 0, 0]} name="Attendance %" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Bottom Widgets Row: Early Warning Alerts, Pending Submissions, Leaves */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Widget 1: Early Warning Alerts */}
        <Card className="border-slate-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <AlertTriangle className="h-4 w-4 text-rose-600" /> Early Warning Alerts
            </CardTitle>
            <Link href="/attendance/alerts" className="text-xs font-bold text-blue-600 hover:underline">
              View All (14)
            </Link>
          </CardHeader>
          <CardContent className="space-y-3 pt-2">
            {recentAlerts.map((alt) => (
              <div
                key={alt.id}
                className="p-3 rounded-lg border border-slate-100 hover:border-slate-200 bg-slate-50/50 space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">{alt.targetName}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                      alt.severity === "high"
                        ? "bg-rose-100 text-rose-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {alt.severity}
                  </span>
                </div>
                <p className="text-[11px] font-semibold text-slate-500">{alt.targetMeta}</p>
                <p className="text-xs text-slate-600 leading-snug">{alt.description}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Widget 2: Pending Leave Requests */}
        <Card className="border-slate-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-amber-600" /> Pending Leave Approvals
            </CardTitle>
            <Link href="/attendance/student-leaves" className="text-xs font-bold text-blue-600 hover:underline">
              Review (6)
            </Link>
          </CardHeader>
          <CardContent className="space-y-3 pt-2">
            {pendingLeaves.map((l) => (
              <div
                key={l.id}
                className="p-3 rounded-lg border border-slate-100 hover:border-slate-200 bg-white space-y-1.5 shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">{l.studentName}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700">
                    {l.totalDays} Days
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  {l.className}-{l.sectionName} • {l.leaveType}
                </p>
                <p className="text-xs text-slate-600 line-clamp-1 italic">&ldquo;{l.reason}&rdquo;</p>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[10px] text-slate-400">From {l.startDate}</span>
                  <Link
                    href="/attendance/student-leaves"
                    className="text-[11px] font-bold text-blue-600 hover:underline"
                  >
                    Review &amp; Approve
                  </Link>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Widget 3: Quick Administrative Actions */}
        <Card className="border-slate-200">
          <CardHeader>
            <CardTitle className="text-sm font-bold text-slate-900">
              Quick Administrative Actions
            </CardTitle>
            <p className="text-xs text-slate-500">
              Attendance management operational shortcuts.
            </p>
          </CardHeader>
          <CardContent className="space-y-2.5">
            <Link
              href="/attendance/students"
              className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:border-blue-300 hover:bg-blue-50/30 transition-all"
            >
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-md bg-blue-100 text-blue-700">
                  <Users className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Take Class Roll Call</h4>
                  <p className="text-[11px] text-slate-500">Daily student roster marking</p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-slate-400" />
            </Link>

            <Link
              href="/attendance/staff"
              className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:border-blue-300 hover:bg-blue-50/30 transition-all"
            >
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-md bg-teal-100 text-[#00BFA6]">
                  <GraduationCap className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Staff Biometric Sync</h4>
                  <p className="text-[11px] text-slate-500">Faculty attendance register</p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-slate-400" />
            </Link>

            <Link
              href="/attendance/corrections"
              className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:border-blue-300 hover:bg-blue-50/30 transition-all"
            >
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-md bg-purple-100 text-purple-700">
                  <CalendarCheck2 className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Approve Corrections</h4>
                  <p className="text-[11px] text-slate-500">4 pending status adjustments</p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-slate-400" />
            </Link>

            <Link
              href="/attendance/reports"
              className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:border-blue-300 hover:bg-blue-50/30 transition-all"
            >
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-md bg-slate-100 text-slate-700">
                  <FileText className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Monthly CBSE Report</h4>
                  <p className="text-[11px] text-slate-500">Export PDF / CSV registers</p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-slate-400" />
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

