"use client";

import React, { useState } from "react";
import { Download } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";
import { AdmissionsNav } from "@/components/admissions/AdmissionsNav";
import {
  MOCK_CLASS_CAPACITY,
  MOCK_COUNSELLOR_PERFORMANCE,
} from "@/data/admissions/mockData";

export const AdmissionReportsView: React.FC = () => {
  const toast = useToast();
  const [session] = useState("2026-2027");

  const handleDownloadReport = (type: "pdf" | "excel") => {
    toast.success(
      `Generating ${type.toUpperCase()} Report`,
      `Admission intelligence dossier for Session ${session} is compiling.`
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Admission Intelligence & Performance Reports"
        subtitle="Cohort analytics, class capacity fill rates, and counsellor conversion metrics for Session 2026-2027"
        breadcrumbs={[
          { label: "Admissions CRM", href: "/admissions/overview" },
          { label: "Reports & Analytics" },
        ]}
        actions={
          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              icon={<Download className="h-4 w-4" />}
              onClick={() => handleDownloadReport("excel")}
            >
              Export Excel
            </Button>
            <Button
              variant="teal"
              size="sm"
              icon={<Download className="h-4 w-4" />}
              onClick={() => handleDownloadReport("pdf")}
            >
              Download PDF Report
            </Button>
          </div>
        }
      />

      {/* Module Navigation Subbar */}
      <AdmissionsNav />

      {/* Row 1: Conversion Funnel & Class Capacity Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Class Capacity vs Applied vs Admitted (8 cols) */}
        <div className="lg:col-span-8">
          <Card className="h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <CardTitle className="text-sm font-bold text-slate-900">
                  Grade-Wise Capacity & Seat Utilization
                </CardTitle>
                <p className="text-xs text-slate-500">
                  Total sanctioned seats vs confirmed enrolments across grades
                </p>
              </div>
              <span className="text-xs font-bold text-[#00BFA6] bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200/50">
                Avg Fill Rate: 76.8%
              </span>
            </CardHeader>
            <CardContent>
              <div className="h-80 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={MOCK_CLASS_CAPACITY}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis
                      dataKey="className"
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
                    <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "10px" }} />
                    <Bar dataKey="seats" name="Sanctioned Seats" fill="#E2E8F0" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="applied" name="Applications" fill="#2563EB" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="admitted" name="Confirmed Admitted" fill="#00BFA6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Funnel Efficiency Metrics (4 cols) */}
        <div className="lg:col-span-4">
          <Card className="h-full flex flex-col justify-between">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold text-slate-900">
                Conversion Funnel Yield
              </CardTitle>
              <p className="text-xs text-slate-500">
                Drop-off rates across stages
              </p>
            </CardHeader>
            <CardContent className="space-y-4 flex-1 flex flex-col justify-center">
              {/* Funnel Step 1 */}
              <div className="p-3.5 rounded-2xl bg-blue-50/60 border border-blue-100">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-blue-950">1. Total Enquiries</span>
                  <span className="font-mono font-extrabold text-blue-900">384</span>
                </div>
                <div className="w-full bg-blue-200 h-1.5 rounded-full mt-2">
                  <div className="bg-[#2563EB] h-1.5 rounded-full w-full" />
                </div>
              </div>

              {/* Funnel Step 2 */}
              <div className="p-3.5 rounded-2xl bg-indigo-50/60 border border-indigo-100">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-indigo-950">2. Applications Submitted</span>
                  <span className="font-mono font-extrabold text-indigo-900">186</span>
                </div>
                <p className="text-[10.5px] text-indigo-700 mt-1">
                  48.4% conversion from lead to applicant
                </p>
                <div className="w-full bg-indigo-200 h-1.5 rounded-full mt-1.5">
                  <div className="bg-indigo-600 h-1.5 rounded-full w-[48%]" />
                </div>
              </div>

              {/* Funnel Step 3 */}
              <div className="p-3.5 rounded-2xl bg-teal-50/60 border border-teal-100">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-teal-950">3. Applications Approved</span>
                  <span className="font-mono font-extrabold text-teal-900">94</span>
                </div>
                <p className="text-[10.5px] text-teal-700 mt-1">
                  50.5% clearance in academic evaluations
                </p>
                <div className="w-full bg-teal-200 h-1.5 rounded-full mt-1.5">
                  <div className="bg-[#00BFA6] h-1.5 rounded-full w-[25%]" />
                </div>
              </div>

              {/* Funnel Step 4 */}
              <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-100">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-emerald-950">4. Confirmed Enrollment</span>
                  <span className="font-mono font-extrabold text-emerald-900">78</span>
                </div>
                <p className="text-[10.5px] text-emerald-700 mt-1">
                  83.0% fee payment yield from approved offers
                </p>
                <div className="w-full bg-emerald-200 h-1.5 rounded-full mt-1.5">
                  <div className="bg-emerald-600 h-1.5 rounded-full w-[20%]" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Row 2: Counsellor Performance Leaderboard */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <div>
            <CardTitle className="text-sm font-bold text-slate-900">
              Admissions Counsellor Performance Index
            </CardTitle>
            <p className="text-xs text-slate-500">
              Workload distribution, conversion yields, and first-contact velocity
            </p>
          </div>
          <span className="text-xs font-bold text-slate-500">
            5 Active Counsellors
          </span>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="pb-3">Counsellor Name</th>
                  <th className="pb-3">Leads Handled</th>
                  <th className="pb-3">Admissions Converted</th>
                  <th className="pb-3">Conversion Rate</th>
                  <th className="pb-3">Avg Response Time</th>
                  <th className="pb-3 text-right">Performance Band</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {MOCK_COUNSELLOR_PERFORMANCE.map((c, idx) => (
                  <tr key={c.name} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#081B4B] text-teal-300 font-bold text-[10px]">
                          {c.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </div>
                        <span className="font-bold text-slate-900">{c.name}</span>
                      </div>
                    </td>
                    <td className="py-3">
                      <span className="font-mono font-semibold text-slate-800">
                        {c.enquiries} leads
                      </span>
                    </td>
                    <td className="py-3">
                      <span className="font-mono font-bold text-[#00BFA6]">
                        {c.converted} students
                      </span>
                    </td>
                    <td className="py-3">
                      <span className="font-mono font-bold text-slate-900">
                        {c.rate}
                      </span>
                    </td>
                    <td className="py-3">
                      <span className="text-slate-600 font-medium">
                        {c.avgResponse}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          idx === 0
                            ? "bg-amber-100 text-amber-800 border border-amber-200"
                            : "bg-teal-50 text-teal-800 border border-teal-200"
                        }`}
                      >
                        {idx === 0 ? "★ Top Performer" : "Exceeding Target"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
