"use client";

import React, { useState } from "react";
import {
  Printer,
  FileSpreadsheet,
  FileText,
  CheckCircle2,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { AttendanceNav } from "@/components/attendance/AttendanceNav";
import { MOCK_CLASSES } from "@/data/academics/mockData";

type ReportType =
  | "daily-summary"
  | "monthly-class"
  | "cbse-certificate"
  | "staff-biometric-lop"
  | "chronic-absenteeism";

export const AttendanceReportsView: React.FC = () => {
  const [selectedReport, setSelectedReport] = useState<ReportType>("daily-summary");
  const [selectedSession, setSelectedSession] = useState("2026-2027");
  const [selectedMonth, setSelectedMonth] = useState("November 2026");
  const [selectedClassId, setSelectedClassId] = useState("cls-10");
  const [selectedSection, setSelectedSection] = useState("A");

  const handleExport = (format: "PDF" | "Excel" | "CSV") => {
    alert(`Generating ${selectedReport.toUpperCase()} report in ${format} format... Download will start shortly.`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance Analytics & Statutory Reports"
        subtitle="CBSE SARAS audit certificates, monthly muster rolls, biometric swipe reconciliation, and loss-of-pay summaries."
        breadcrumbs={[
          { label: "Attendance", href: "/attendance" },
          { label: "Reports" },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleExport("Excel")}
              leftIcon={<FileSpreadsheet className="w-4 h-4 text-emerald-600" />}
            >
              Export Excel
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleExport("PDF")}
              leftIcon={<FileText className="w-4 h-4 text-rose-600" />}
            >
              Export PDF
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleExport("PDF")}
              leftIcon={<Printer className="w-4 h-4 text-slate-600" />}
            >
              Print
            </Button>
          </div>
        }
      />

      <AttendanceNav />

      {/* Report Selection Tabs */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-2.5">
        {[
          { id: "daily-summary", label: "Daily Summary", desc: "School-wide headcount" },
          { id: "monthly-class", label: "Monthly Class Matrix", desc: "Day 1-31 grid" },
          { id: "cbse-certificate", label: "CBSE SARAS Certificate", desc: "Admit card compliance" },
          { id: "staff-biometric-lop", label: "Staff LOP & Muster", desc: "Payroll biometric logs" },
          { id: "chronic-absenteeism", label: "Chronic Absenteeism", desc: "<75% Risk Roster" },
        ].map((tab) => {
          const isActive = selectedReport === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedReport(tab.id as ReportType)}
              className={`p-3 rounded-xl border text-left transition-all ${
                isActive
                  ? "border-blue-600 bg-blue-50/70 shadow-xs ring-1 ring-blue-600"
                  : "border-slate-200 bg-white hover:bg-slate-50"
              }`}
            >
              <div className={`text-xs font-bold ${isActive ? "text-blue-700" : "text-slate-800"}`}>
                {tab.label}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">{tab.desc}</div>
            </button>
          );
        })}
      </div>

      {/* Filter Parameters */}
      <Card className="border border-slate-200/80 bg-white shadow-xs">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Academic Session</label>
              <select
                value={selectedSession}
                onChange={(e) => setSelectedSession(e.target.value)}
                className="w-full h-8 px-2.5 rounded-md border border-slate-300 font-medium text-slate-800 bg-white"
              >
                <option value="2026-2027">Session 2026-2027</option>
                <option value="2025-2026">Session 2025-2026</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Target Period / Month</label>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="w-full h-8 px-2.5 rounded-md border border-slate-300 font-medium text-slate-800 bg-white"
              >
                <option value="November 2026">November 2026</option>
                <option value="October 2026">October 2026</option>
                <option value="September 2026">September 2026</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Class</label>
              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="w-full h-8 px-2.5 rounded-md border border-slate-300 font-medium text-slate-800 bg-white"
              >
                {MOCK_CLASSES.map((cls) => (
                  <option key={cls.id} value={cls.id}>
                    {cls.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Section</label>
              <select
                value={selectedSection}
                onChange={(e) => setSelectedSection(e.target.value)}
                className="w-full h-8 px-2.5 rounded-md border border-slate-300 font-medium text-slate-800 bg-white"
              >
                <option value="A">Section A</option>
                <option value="B">Section B</option>
                <option value="C">Section C</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Report Preview Document Card */}
      <Card className="border border-slate-200/80 bg-white shadow-xs overflow-hidden">
        {/* Document Header */}
        <div className="p-6 border-b border-slate-200 bg-slate-50/60 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-blue-600 mb-1">
              ANVAYROBO SchoolIQ Institutional Report Engine
            </div>
            <h3 className="text-base font-bold text-slate-900">
              {selectedReport === "daily-summary" && "Daily Student & Staff Headcount Summary"}
              {selectedReport === "monthly-class" && `Monthly Attendance Register Matrix — Class 10-A (${selectedMonth})`}
              {selectedReport === "cbse-certificate" && "CBSE Examination Rule 13 / 14 Attendance Compliance Certificate"}
              {selectedReport === "staff-biometric-lop" && `Staff Biometric Swipe & Loss of Pay (LOP) Schedule (${selectedMonth})`}
              {selectedReport === "chronic-absenteeism" && "Chronic Absenteeism & Critical Low-Attendance Roster (<75%)"}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Generated on 05 Nov 2026, 10:45 AM • Verified by Principal Office
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs px-2.5 py-1 rounded bg-emerald-100 text-emerald-800 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Statutory Validated
            </span>
          </div>
        </div>

        {/* Dynamic Report Content Table */}
        <div className="overflow-x-auto p-4 sm:p-6">
          {selectedReport === "daily-summary" && (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-100/70 font-semibold text-slate-700">
                  <th className="py-2.5 px-3">Class & Section</th>
                  <th className="py-2.5 px-3">Enrolled</th>
                  <th className="py-2.5 px-3 text-emerald-700">Present</th>
                  <th className="py-2.5 px-3 text-rose-700">Absent</th>
                  <th className="py-2.5 px-3 text-blue-700">On Leave</th>
                  <th className="py-2.5 px-3 text-amber-700">Late</th>
                  <th className="py-2.5 px-3">Turnout %</th>
                  <th className="py-2.5 px-3">Submission Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {[
                  { cls: "Class 10-A", enrolled: 38, p: 35, a: 2, ol: 1, l: 1, pct: "94.7%", status: "Submitted by Mrs. Meenakshi" },
                  { cls: "Class 10-B", enrolled: 36, p: 34, a: 1, ol: 1, l: 0, pct: "97.2%", status: "Submitted by Mr. Rajesh" },
                  { cls: "Class 11-A (Sci)", enrolled: 42, p: 39, a: 2, ol: 1, l: 2, pct: "95.2%", status: "Submitted by Dr. Sharma" },
                  { cls: "Class 11-B (Com)", enrolled: 40, p: 37, a: 2, ol: 1, l: 1, pct: "95.0%", status: "Submitted by Mrs. Gupta" },
                  { cls: "Class 12-A (Sci)", enrolled: 44, p: 41, a: 2, ol: 1, l: 3, pct: "95.4%", status: "Submitted by Er. Ananya Sen" },
                  { cls: "Class 12-B (Hum)", enrolled: 35, p: 31, a: 3, ol: 1, l: 0, pct: "91.4%", status: "Submitted by Mr. Verma" },
                ].map((row, i) => (
                  <tr key={i} className="hover:bg-slate-50/80">
                    <td className="py-2.5 px-3 font-semibold text-slate-900">{row.cls}</td>
                    <td className="py-2.5 px-3 font-mono">{row.enrolled}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-emerald-700">{row.p}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-rose-700">{row.a}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-blue-700">{row.ol}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-amber-700">{row.l}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{row.pct}</td>
                    <td className="py-2.5 px-3 text-slate-500 text-[11px]">{row.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {selectedReport === "cbse-certificate" && (
            <div className="space-y-4 max-w-3xl mx-auto p-4 border border-slate-200 rounded-xl bg-slate-50/30">
              <div className="text-center space-y-1">
                <div className="font-bold text-sm text-slate-900 uppercase">
                  DELHI PUBLIC ACADEMY (ANVAYROBO AFFILIATED)
                </div>
                <div className="text-xs text-slate-500">
                  Affiliation No. 2130000 • School Code: 54321
                </div>
                <div className="text-xs font-semibold text-blue-700 pt-2 uppercase tracking-wide">
                  CBSE Rule 13/14 Minimum Attendance Eligibility Certificate
                </div>
              </div>

              <p className="text-xs text-slate-700 leading-relaxed pt-2">
                This is to officially certify that out of a total of <strong>180 institutional working days</strong> in
                Academic Session 2026-2027, the following students of Class 10 have satisfied or failed the statutory
                75% attendance criterion stipulated by CBSE for board exam admit card issuance:
              </p>

              <table className="w-full text-left border-collapse text-xs border border-slate-200 mt-2">
                <thead>
                  <tr className="bg-slate-100 text-slate-800 font-semibold">
                    <th className="p-2 border">Roll No</th>
                    <th className="p-2 border">Candidate Name</th>
                    <th className="p-2 border">Total Held</th>
                    <th className="p-2 border">Attended</th>
                    <th className="p-2 border">% Obtained</th>
                    <th className="p-2 border">Admit Card Eligibility</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-2 border font-mono">01</td>
                    <td className="p-2 border font-semibold">Vihaan Patel</td>
                    <td className="p-2 border font-mono">180</td>
                    <td className="p-2 border font-mono">174</td>
                    <td className="p-2 border font-mono font-bold text-emerald-700">96.7%</td>
                    <td className="p-2 border text-emerald-700 font-semibold">Eligible (Clear)</td>
                  </tr>
                  <tr>
                    <td className="p-2 border font-mono">02</td>
                    <td className="p-2 border font-semibold">Ananya Sharma</td>
                    <td className="p-2 border font-mono">180</td>
                    <td className="p-2 border font-mono">177</td>
                    <td className="p-2 border font-mono font-bold text-emerald-700">98.3%</td>
                    <td className="p-2 border text-emerald-700 font-semibold">Eligible (Clear)</td>
                  </tr>
                  <tr className="bg-rose-50/60">
                    <td className="p-2 border font-mono">03</td>
                    <td className="p-2 border font-semibold text-rose-900">Kabir Mehta</td>
                    <td className="p-2 border font-mono">180</td>
                    <td className="p-2 border font-mono">122</td>
                    <td className="p-2 border font-mono font-bold text-rose-700">67.8%</td>
                    <td className="p-2 border text-rose-700 font-semibold">
                      Debarred (Medical Condonation Pending)
                    </td>
                  </tr>
                </tbody>
              </table>

              <div className="flex justify-between items-end pt-8 text-xs text-slate-600">
                <div className="border-t border-slate-400 pt-1 w-44 text-center">
                  Class Teacher Signature
                </div>
                <div className="border-t border-slate-400 pt-1 w-44 text-center">
                  Principal Seal & Signature
                </div>
              </div>
            </div>
          )}

          {selectedReport !== "daily-summary" && selectedReport !== "cbse-certificate" && (
            <div className="p-8 text-center text-slate-500">
              <FileSpreadsheet className="w-12 h-12 text-blue-500 mx-auto mb-2 opacity-80" />
              <h4 className="text-sm font-semibold text-slate-800">Report Ready for Export</h4>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                Full analytical dataset prepared for {selectedMonth}. Click above to download complete Excel or PDF
                with all individual row calculations.
              </p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

