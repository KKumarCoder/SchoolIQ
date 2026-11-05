"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Users,
  UserPlus,
  FileSpreadsheet,
  Clock,
  CheckCircle2,
  TrendingUp,
  AlertCircle,
  HelpCircle,
  ArrowRight,
  PhoneCall,
  Calendar,
  Sparkles,
  Kanban,
  Download,
} from "lucide-react";
import {
  AreaChart,
  Area,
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
import { StatusBadge } from "@/components/ui/StatusBadge";
import { AdmissionsNav } from "@/components/admissions/AdmissionsNav";
import {
  MOCK_ADMISSION_METRICS,
  MOCK_ADMISSION_TRENDS,
  MOCK_SOURCE_DISTRIBUTION,
  MOCK_APPLICATION_STAGE_COUNTS,
  MOCK_ENQUIRIES,
  MOCK_FOLLOW_UPS,
} from "@/data/admissions/mockData";

export const AdmissionsOverviewView: React.FC = () => {
  const [trendRange, setTrendRange] = useState<"6m" | "1y">("6m");
  const metrics = MOCK_ADMISSION_METRICS;
  const recentEnquiries = MOCK_ENQUIRIES.slice(0, 5);
  const upcomingFollowups = MOCK_FOLLOW_UPS.slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Admissions Command Center"
        subtitle="Real-time intake tracking, application pipelines, and enrollment analytics for 2026-2027"
        badge={
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-[#00BFA6] text-xs font-bold shadow-2xs">
            <Sparkles className="h-3.5 w-3.5" /> Session 2026-27 Active
          </span>
        }
        actions={
          <div className="flex items-center gap-2.5">
            <Link href="/admissions/enquiries/new">
              <Button
                variant="teal"
                size="sm"
                icon={<UserPlus className="h-4 w-4" />}
              >
                New Enquiry
              </Button>
            </Link>
            <Link href="/admissions/applications/new">
              <Button
                variant="secondary"
                size="sm"
                icon={<FileSpreadsheet className="h-4 w-4" />}
              >
                New Application
              </Button>
            </Link>
          </div>
        }
      />

      {/* Module Navigation Subbar */}
      <AdmissionsNav />

      {/* 8 Metric KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 xl:grid-cols-8 gap-3">
        {/* Total Enquiries */}
        <div className="rounded-2xl border border-slate-100 bg-white p-3.5 shadow-2xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Total Enquiries
            </span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
              <HelpCircle className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-xl font-extrabold text-slate-900">
              {metrics.totalEnquiries}
            </span>
            <span className="text-[10px] font-bold text-emerald-600">+14% MoM</span>
          </div>
        </div>

        {/* New Enquiries */}
        <div className="rounded-2xl border border-slate-100 bg-white p-3.5 shadow-2xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              New Leads
            </span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-50 text-[#00BFA6]">
              <UserPlus className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-xl font-extrabold text-slate-900">
              {metrics.newEnquiries}
            </span>
            <span className="text-[10px] font-bold text-[#00BFA6]">This Week</span>
          </div>
        </div>

        {/* Applications Received */}
        <div className="rounded-2xl border border-slate-100 bg-white p-3.5 shadow-2xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Applications
            </span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <FileSpreadsheet className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-xl font-extrabold text-slate-900">
              {metrics.applicationsReceived}
            </span>
            <span className="text-[10px] font-bold text-indigo-600">48.4% intake</span>
          </div>
        </div>

        {/* Under Review */}
        <div className="rounded-2xl border border-slate-100 bg-white p-3.5 shadow-2xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Under Review
            </span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-xl font-extrabold text-slate-900">
              {metrics.applicationsUnderReview}
            </span>
            <span className="text-[10px] font-bold text-amber-600">In Review</span>
          </div>
        </div>

        {/* Approved Applications */}
        <div className="rounded-2xl border border-slate-100 bg-white p-3.5 shadow-2xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Approved
            </span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-50 text-[#00BFA6]">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-xl font-extrabold text-slate-900">
              {metrics.approvedApplications}
            </span>
            <span className="text-[10px] font-bold text-teal-600">Offer Sent</span>
          </div>
        </div>

        {/* Confirmed Admissions */}
        <div className="rounded-2xl border border-slate-100 bg-white p-3.5 shadow-2xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Confirmed
            </span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-xl font-extrabold text-slate-900">
              {metrics.confirmedAdmissions}
            </span>
            <span className="text-[10px] font-bold text-emerald-600">Fees Paid</span>
          </div>
        </div>

        {/* Conversion Rate */}
        <div className="rounded-2xl border border-slate-100 bg-white p-3.5 shadow-2xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Conversion
            </span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-50 text-[#00CFE8]">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-xl font-extrabold text-slate-900">
              {metrics.conversionRate}%
            </span>
            <span className="text-[10px] font-bold text-cyan-700">+3.2% vs ly</span>
          </div>
        </div>

        {/* Pending Follow-ups */}
        <div className="rounded-2xl border border-slate-100 bg-white p-3.5 shadow-2xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Pending Calls
            </span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
              <AlertCircle className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-xl font-extrabold text-slate-900">
              {metrics.pendingFollowUps}
            </span>
            <span className="text-[10px] font-bold text-rose-600">Action Req</span>
          </div>
        </div>
      </div>

      {/* Row 1: Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Enquiry & Application Progression Chart (8 cols) */}
        <div className="lg:col-span-8">
          <Card className="h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <CardTitle className="text-sm font-bold text-slate-900">
                  Admission Intake & Conversion Trend
                </CardTitle>
                <p className="text-xs text-slate-500 mt-0.5">
                  Comparison between incoming enquiries, submitted applications, and final admissions
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setTrendRange("6m")}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                    trendRange === "6m"
                      ? "bg-[#081B4B] text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  6 Months
                </button>
                <button
                  onClick={() => setTrendRange("1y")}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                    trendRange === "1y"
                      ? "bg-[#081B4B] text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  Full Session
                </button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-72 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={MOCK_ADMISSION_TRENDS}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="colorEnquiries" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563EB" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#2563EB" stopOpacity={0.0} />
                      </linearGradient>
                      <linearGradient id="colorApps" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#00BFA6" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#00BFA6" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#64748B", fontSize: 11 }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#64748B", fontSize: 11 }}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "14px",
                        border: "1px solid #E2E8F0",
                        boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)",
                        fontSize: "12px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="enquiries"
                      name="Enquiries"
                      stroke="#2563EB"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#colorEnquiries)"
                    />
                    <Area
                      type="monotone"
                      dataKey="applications"
                      name="Applications"
                      stroke="#00BFA6"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#colorApps)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Chart Legend Summary */}
              <div className="flex items-center justify-center gap-6 pt-3 border-t border-slate-100 text-xs text-slate-600">
                <span className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-[#2563EB]" />
                  <span>Enquiries (384)</span>
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-[#00BFA6]" />
                  <span>Applications (186)</span>
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-[#10B981]" />
                  <span>Admissions Confirmed (78)</span>
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Enquiry Source Distribution Donut Chart (4 cols) */}
        <div className="lg:col-span-4">
          <Card className="h-full flex flex-col justify-between">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold text-slate-900">
                Enquiry Acquisition Channels
              </CardTitle>
              <p className="text-xs text-slate-500">
                Where prospective parents discover SchoolIQ
              </p>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col justify-center">
              <div className="h-48 w-full relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={MOCK_SOURCE_DISTRIBUTION}
                      innerRadius={55}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {MOCK_SOURCE_DISTRIBUTION.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val: unknown) => [`${val}%`, "Share"]}
                      contentStyle={{
                        borderRadius: "12px",
                        border: "1px solid #E2E8F0",
                        fontSize: "12px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-xl font-extrabold text-slate-900">38%</span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">
                    Website Top
                  </span>
                </div>
              </div>

              {/* Source breakdown list */}
              <div className="space-y-2 pt-3 border-t border-slate-100">
                {MOCK_SOURCE_DISTRIBUTION.map((source) => (
                  <div
                    key={source.name}
                    className="flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: source.color }}
                      />
                      <span className="text-slate-700 font-medium">{source.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-slate-400 text-[11px] font-mono">
                        {source.count} leads
                      </span>
                      <span className="font-bold text-slate-900 w-8 text-right">
                        {source.value}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Row 2: Pipeline Stages & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Pipeline Stage Bar Breakdown (8 cols) */}
        <div className="lg:col-span-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div>
                <CardTitle className="text-sm font-bold text-slate-900">
                  Application Stage Pipeline
                </CardTitle>
                <p className="text-xs text-slate-500">
                  Current volume across application lifecycle stages
                </p>
              </div>
              <Link href="/admissions/pipeline">
                <Button
                  variant="outline"
                  size="xs"
                  icon={<Kanban className="h-3.5 w-3.5" />}
                >
                  Open Kanban Board
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
                {MOCK_APPLICATION_STAGE_COUNTS.map((stage) => (
                  <div
                    key={stage.stage}
                    className="flex flex-col items-center justify-center p-3 rounded-2xl border border-slate-100 bg-slate-50/60 text-center hover:bg-slate-100/70 transition-colors"
                  >
                    <span className="text-[11px] font-bold text-slate-500 truncate w-full">
                      {stage.stage}
                    </span>
                    <span className="text-lg font-extrabold text-slate-900 mt-1">
                      {stage.count}
                    </span>
                    <span
                      className={`mt-1.5 px-2 py-0.5 rounded-full text-[9.5px] font-bold ${stage.color}`}
                    >
                      Active
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Action Navigation Card (4 cols) */}
        <div className="lg:col-span-4">
          <Card className="h-full">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold text-slate-900">
                Admissions Quick Actions
              </CardTitle>
              <p className="text-xs text-slate-500">
                Direct shortcuts to frequent registrar operations
              </p>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link
                href="/admissions/enquiries/new"
                className="flex items-center justify-between p-2.5 rounded-xl border border-slate-100 bg-slate-50/60 hover:bg-teal-50/50 hover:border-teal-200 transition-all text-xs font-semibold text-slate-800 group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#00BFA6]/10 text-[#00BFA6]">
                    <UserPlus className="h-4 w-4" />
                  </div>
                  <span>Intake New Enquiry</span>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-[#00BFA6] group-hover:translate-x-0.5 transition-transform" />
              </Link>

              <Link
                href="/admissions/follow-ups"
                className="flex items-center justify-between p-2.5 rounded-xl border border-slate-100 bg-slate-50/60 hover:bg-blue-50/50 hover:border-blue-200 transition-all text-xs font-semibold text-slate-800 group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-100 text-[#2563EB]">
                    <Clock className="h-4 w-4" />
                  </div>
                  <span>Schedule Counsellor Call</span>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-[#2563EB] group-hover:translate-x-0.5 transition-transform" />
              </Link>

              <Link
                href="/admissions/document-verification"
                className="flex items-center justify-between p-2.5 rounded-xl border border-slate-100 bg-slate-50/60 hover:bg-amber-50/50 hover:border-amber-200 transition-all text-xs font-semibold text-slate-800 group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <span>Verify Applicant Documents</span>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-amber-600 group-hover:translate-x-0.5 transition-transform" />
              </Link>

              <Link
                href="/admissions/reports"
                className="flex items-center justify-between p-2.5 rounded-xl border border-slate-100 bg-slate-50/60 hover:bg-purple-50/50 hover:border-purple-200 transition-all text-xs font-semibold text-slate-800 group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-purple-100 text-purple-700">
                    <Download className="h-4 w-4" />
                  </div>
                  <span>Export Admission Reports</span>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-purple-600 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Row 3: Recent Enquiries & Upcoming Follow-ups */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Recent Enquiries Table (7 cols) */}
        <div className="lg:col-span-7">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div>
                <CardTitle className="text-sm font-bold text-slate-900">
                  Recent Enquiries
                </CardTitle>
                <p className="text-xs text-slate-500">
                  Latest parent queries received today
                </p>
              </div>
              <Link href="/admissions/enquiries">
                <Button variant="ghost" size="xs">
                  View All Enquiries
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-700">
                  <thead>
                    <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      <th className="pb-2">Student & Parent</th>
                      <th className="pb-2">Class</th>
                      <th className="pb-2">Source</th>
                      <th className="pb-2">Status</th>
                      <th className="pb-2 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recentEnquiries.map((enq) => (
                      <tr key={enq.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-2.5">
                          <p className="font-bold text-slate-900">{enq.studentName}</p>
                          <p className="text-[11px] text-slate-400">
                            {enq.parentName} • {enq.mobileNumber}
                          </p>
                        </td>
                        <td className="py-2.5">
                          <span className="font-semibold text-slate-700">
                            {enq.interestedClass}
                          </span>
                        </td>
                        <td className="py-2.5">
                          <span className="text-slate-500">{enq.source}</span>
                        </td>
                        <td className="py-2.5">
                          <StatusBadge
                            variant={
                              enq.status === "new"
                                ? "info"
                                : enq.status === "contacted"
                                ? "teal"
                                : enq.status === "converted"
                                ? "success"
                                : "neutral"
                            }
                            size="sm"
                          >
                            {enq.status.replace("_", " ")}
                          </StatusBadge>
                        </td>
                        <td className="py-2.5 text-right">
                          <Link href={`/admissions/enquiries/${enq.id}`}>
                            <span className="text-[#2563EB] hover:underline font-semibold cursor-pointer">
                              Inspect
                            </span>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Upcoming Follow-ups (5 cols) */}
        <div className="lg:col-span-5">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div>
                <CardTitle className="text-sm font-bold text-slate-900">
                  Scheduled Follow-ups
                </CardTitle>
                <p className="text-xs text-slate-500">
                  Priority calls & parent visits due today
                </p>
              </div>
              <Link href="/admissions/follow-ups">
                <Button variant="ghost" size="xs">
                  View Schedule
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {upcomingFollowups.map((flw) => (
                <div
                  key={flw.id}
                  className="p-3 rounded-2xl border border-slate-100 bg-white shadow-2xs hover:border-slate-200 transition-all flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-2.5">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                      {flw.type === "campus_visit" ? (
                        <Calendar className="h-4 w-4" />
                      ) : (
                        <PhoneCall className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-slate-900 text-xs">
                          {flw.studentName}
                        </p>
                        <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                          {flw.interestedClass}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {flw.notes}
                      </p>
                      <p className="text-[10px] font-semibold text-slate-400 mt-1">
                        Counsellor: {flw.assignedCounsellor}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="block text-[11px] font-bold text-[#081B4B]">
                      {flw.time}
                    </span>
                    <span className="block text-[10px] text-slate-400">
                      {flw.date}
                    </span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
