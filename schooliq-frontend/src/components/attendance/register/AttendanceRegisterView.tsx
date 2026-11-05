"use client";

import React, { useState, useMemo } from "react";
import {
  Users,
  GraduationCap,
  Search,
  AlertTriangle,
  FileSpreadsheet,
  Printer,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { AttendanceNav } from "@/components/attendance/AttendanceNav";
import {
  MOCK_STUDENT_MONTHLY_REGISTER,
  MOCK_STAFF_MONTHLY_REGISTER,
} from "@/data/attendance/mockData";
import { MOCK_CLASSES } from "@/data/academics/mockData";
import { AttendanceStatus } from "@/types/attendance";

const MONTHS = [
  "January 2026",
  "February 2026",
  "March 2026",
  "April 2026",
  "May 2026",
  "June 2026",
  "July 2026",
  "August 2026",
  "September 2026",
  "October 2026",
  "November 2026",
  "December 2026",
];

const DAYS_IN_VIEW = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];

export const AttendanceRegisterView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"students" | "staff">("students");
  const [selectedMonth, setSelectedMonth] = useState("November 2026");
  const [selectedClassId, setSelectedClassId] = useState("cls-10");
  const [selectedSection, setSelectedSection] = useState("A");
  const [selectedDepartment, setSelectedDepartment] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterBelow75Only, setFilterBelow75Only] = useState(false);

  // Filtered Students
  const filteredStudents = useMemo(() => {
    return MOCK_STUDENT_MONTHLY_REGISTER.filter((stu) => {
      const matchesSearch =
        stu.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        stu.rollNumber.includes(searchQuery) ||
        stu.admissionNo.toLowerCase().includes(searchQuery.toLowerCase());
      const matches75 = !filterBelow75Only || stu.attendancePercentage < 75;
      return matchesSearch && matches75;
    });
  }, [searchQuery, filterBelow75Only]);

  // Filtered Staff
  const filteredStaff = useMemo(() => {
    return MOCK_STAFF_MONTHLY_REGISTER.filter((staff) => {
      const matchesDept =
        selectedDepartment === "all" || staff.department === selectedDepartment;
      const matchesSearch =
        staff.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        staff.employeeId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        staff.designation.toLowerCase().includes(searchQuery.toLowerCase());
      const matches75 = !filterBelow75Only || staff.attendancePercentage < 75;
      return matchesDept && matchesSearch && matches75;
    });
  }, [selectedDepartment, searchQuery, filterBelow75Only]);

  // Status cell style helper
  const renderCellBadge = (status?: AttendanceStatus | "Holiday" | "Sunday") => {
    if (!status) return <span className="text-slate-300">-</span>;
    if (status === "Sunday") {
      return (
        <span className="inline-block w-6 h-6 leading-6 text-[10px] font-semibold text-slate-400 bg-slate-100 rounded">
          Sun
        </span>
      );
    }
    if (status === "Holiday") {
      return (
        <span className="inline-block w-6 h-6 leading-6 text-[10px] font-semibold text-purple-700 bg-purple-100 rounded">
          H
        </span>
      );
    }
    if (status === "Present") {
      return (
        <span className="inline-block w-6 h-6 leading-6 text-[11px] font-bold text-emerald-700 bg-emerald-100/90 rounded">
          P
        </span>
      );
    }
    if (status === "Absent") {
      return (
        <span className="inline-block w-6 h-6 leading-6 text-[11px] font-bold text-rose-700 bg-rose-100 rounded">
          A
        </span>
      );
    }
    if (status === "Late") {
      return (
        <span className="inline-block w-6 h-6 leading-6 text-[11px] font-bold text-amber-700 bg-amber-100 rounded">
          L
        </span>
      );
    }
    if (status === "Half Day") {
      return (
        <span className="inline-block w-6 h-6 leading-6 text-[10px] font-bold text-purple-700 bg-purple-100 rounded">
          HD
        </span>
      );
    }
    if (status === "On Leave") {
      return (
        <span className="inline-block w-6 h-6 leading-6 text-[10px] font-bold text-blue-700 bg-blue-100 rounded">
          OL
        </span>
      );
    }
    return <span className="text-slate-400">{status}</span>;
  };

  const handleExport = (format: "Excel" | "CSV" | "Print") => {
    alert(`Exporting ${activeTab === "students" ? "Student" : "Staff"} Monthly Register (${selectedMonth}) in ${format} format.`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance Register"
        subtitle="CBSE statutory monthly muster roll matrix, aggregated percentage calculations, and admit-card compliance."
        breadcrumbs={[
          { label: "Attendance", href: "/attendance" },
          { label: "Monthly Register" },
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
              onClick={() => handleExport("Print")}
              leftIcon={<Printer className="w-4 h-4 text-slate-600" />}
            >
              Print Register
            </Button>
          </div>
        }
      />

      <AttendanceNav />

      {/* Tab Switcher & Filter Bar */}
      <Card className="border border-slate-200/80 bg-white shadow-xs">
        <CardContent className="p-4 space-y-3.5">
          {/* Top Row: Switch between Students and Staff */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setActiveTab("students")}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  activeTab === "students"
                    ? "bg-white text-blue-600 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Users className="w-4 h-4" />
                Student Register
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("staff")}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  activeTab === "staff"
                    ? "bg-white text-blue-600 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <GraduationCap className="w-4 h-4" />
                Staff Register
              </button>
            </div>

            {/* Month Picker */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">Period:</span>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="h-8 px-2.5 rounded-md border border-slate-300 text-xs font-semibold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                {MONTHS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Second Row: Specific Filters */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-1">
            {activeTab === "students" ? (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Class</label>
                  <select
                    value={selectedClassId}
                    onChange={(e) => setSelectedClassId(e.target.value)}
                    className="w-full h-8 px-2.5 rounded-md border border-slate-300 text-xs font-medium text-slate-800 bg-white"
                  >
                    {MOCK_CLASSES.map((cls) => (
                      <option key={cls.id} value={cls.id}>
                        {cls.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Section</label>
                  <select
                    value={selectedSection}
                    onChange={(e) => setSelectedSection(e.target.value)}
                    className="w-full h-8 px-2.5 rounded-md border border-slate-300 text-xs font-medium text-slate-800 bg-white"
                  >
                    <option value="A">Section A</option>
                    <option value="B">Section B</option>
                    <option value="C">Section C</option>
                  </select>
                </div>
              </>
            ) : (
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">Department</label>
                <select
                  value={selectedDepartment}
                  onChange={(e) => setSelectedDepartment(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md border border-slate-300 text-xs font-medium text-slate-800 bg-white"
                >
                  <option value="all">All Departments</option>
                  <option value="Science">Science</option>
                  <option value="Mathematics">Mathematics</option>
                  <option value="Humanities">Humanities</option>
                  <option value="Computer Science">Computer Science</option>
                  <option value="Administration">Administration</option>
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Search</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Name, Roll No, or ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-8 pl-8 pr-2.5 rounded-md border border-slate-300 text-xs text-slate-800 bg-white placeholder:text-slate-400"
                />
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              </div>
            </div>

            <div className="flex items-end">
              <label className="flex items-center gap-2 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200/80 rounded-md px-3 h-8 w-full cursor-pointer hover:bg-rose-100/60 transition-colors">
                <input
                  type="checkbox"
                  checked={filterBelow75Only}
                  onChange={(e) => setFilterBelow75Only(e.target.checked)}
                  className="rounded text-rose-600 focus:ring-rose-500 h-3.5 w-3.5"
                />
                <span className="flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Show Below 75% Only
                </span>
              </label>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Legend strip */}
      <div className="flex flex-wrap items-center gap-3 text-xs bg-slate-50 border border-slate-200/70 p-2.5 rounded-lg text-slate-600">
        <span className="font-semibold text-slate-800 text-[11px] uppercase tracking-wide">Key:</span>
        <span className="flex items-center gap-1">
          <span className="w-5 h-5 flex items-center justify-center font-bold text-[10px] text-emerald-700 bg-emerald-100 rounded">P</span>
          Present
        </span>
        <span className="flex items-center gap-1">
          <span className="w-5 h-5 flex items-center justify-center font-bold text-[10px] text-rose-700 bg-rose-100 rounded">A</span>
          Absent
        </span>
        <span className="flex items-center gap-1">
          <span className="w-5 h-5 flex items-center justify-center font-bold text-[10px] text-amber-700 bg-amber-100 rounded">L</span>
          Late
        </span>
        <span className="flex items-center gap-1">
          <span className="w-5 h-5 flex items-center justify-center font-bold text-[10px] text-blue-700 bg-blue-100 rounded">OL</span>
          On Leave
        </span>
        <span className="flex items-center gap-1">
          <span className="w-5 h-5 flex items-center justify-center font-bold text-[10px] text-purple-700 bg-purple-100 rounded">H</span>
          Holiday
        </span>
        <span className="flex items-center gap-1">
          <span className="w-5 h-5 flex items-center justify-center font-bold text-[10px] text-slate-400 bg-slate-100 rounded">Sun</span>
          Sunday
        </span>
        <span className="ml-auto text-[11px] text-slate-500 italic">
          * Red percentage indicates admit-card debarment threshold (&lt;75% CBSE requirement)
        </span>
      </div>

      {/* Monthly Register Table */}
      <Card className="border border-slate-200/80 bg-white shadow-xs overflow-hidden">
        <CardHeader className="px-5 py-3.5 border-b border-slate-100 bg-slate-50/50 flex flex-row items-center justify-between">
          <div className="flex items-center gap-2">
            <CardTitle className="text-sm font-semibold text-slate-900">
              {activeTab === "students"
                ? `Student Monthly Muster: Class 10-A (${selectedMonth})`
                : `Faculty & Staff Muster Roll (${selectedMonth})`}
            </CardTitle>
            <span className="text-xs bg-slate-200 text-slate-700 font-medium px-2 py-0.5 rounded-full">
              Days 1 — 15
            </span>
          </div>
          <div className="text-xs text-slate-500">
            Total records: {activeTab === "students" ? filteredStudents.length : filteredStaff.length}
          </div>
        </CardHeader>

        <div className="overflow-x-auto">
          <table className="w-full text-center border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/90 text-slate-700 font-semibold text-[11px]">
                <th className="py-2.5 px-3 text-left w-12 sticky left-0 bg-slate-50 z-10 border-r border-slate-200">
                  {activeTab === "students" ? "Roll" : "ID"}
                </th>
                <th className="py-2.5 px-3 text-left min-w-[150px] sticky left-12 bg-slate-50 z-10 border-r border-slate-200">
                  {activeTab === "students" ? "Student Name" : "Staff Name & Dept"}
                </th>
                {DAYS_IN_VIEW.map((day) => (
                  <th key={day} className="py-2 px-1 w-8 font-mono text-[11px] text-slate-600">
                    {day}
                  </th>
                ))}
                <th className="py-2.5 px-2 bg-emerald-50 text-emerald-800 font-bold border-l border-slate-200">
                  Pres
                </th>
                <th className="py-2.5 px-2 bg-rose-50 text-rose-800 font-bold">
                  Abs
                </th>
                <th className="py-2.5 px-2 bg-blue-50 text-blue-800 font-bold">
                  Leave
                </th>
                <th className="py-2.5 px-2.5 bg-slate-100 text-slate-900 font-bold border-l border-slate-200">
                  % Attn
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {activeTab === "students" ? (
                filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={21} className="py-8 text-center text-slate-500">
                      No student records match the filters.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((stu) => {
                    const isBelow75 = stu.attendancePercentage < 75;
                    return (
                      <tr key={stu.studentId} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-2.5 px-3 text-left font-mono font-medium text-slate-900 sticky left-0 bg-white z-10 border-r border-slate-100">
                          {stu.rollNumber}
                        </td>
                        <td className="py-2.5 px-3 text-left font-semibold text-slate-900 sticky left-12 bg-white z-10 border-r border-slate-100">
                          <div>{stu.studentName}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{stu.admissionNo}</div>
                        </td>
                        {DAYS_IN_VIEW.map((day) => (
                          <td key={day} className="py-1 px-1">
                            {renderCellBadge(stu.days[day])}
                          </td>
                        ))}
                        <td className="py-2 px-2 font-mono font-bold text-emerald-700 bg-emerald-50/40 border-l border-slate-100">
                          {stu.totalPresent}
                        </td>
                        <td className="py-2 px-2 font-mono font-bold text-rose-700 bg-rose-50/40">
                          {stu.totalAbsent}
                        </td>
                        <td className="py-2 px-2 font-mono font-bold text-blue-700 bg-blue-50/40">
                          {stu.totalLeave}
                        </td>
                        <td
                          className={`py-2 px-2.5 font-mono font-bold border-l border-slate-100 ${
                            isBelow75 ? "text-rose-700 bg-rose-50" : "text-emerald-700 bg-slate-50/60"
                          }`}
                        >
                          {stu.attendancePercentage.toFixed(1)}%
                        </td>
                      </tr>
                    );
                  })
                )
              ) : filteredStaff.length === 0 ? (
                <tr>
                  <td colSpan={21} className="py-8 text-center text-slate-500">
                    No staff records match the filters.
                  </td>
                </tr>
              ) : (
                filteredStaff.map((staff) => {
                  const isBelow75 = staff.attendancePercentage < 75;
                  return (
                    <tr key={staff.employeeId} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2.5 px-3 text-left font-mono font-medium text-slate-900 sticky left-0 bg-white z-10 border-r border-slate-100">
                        {staff.employeeId}
                      </td>
                      <td className="py-2.5 px-3 text-left font-semibold text-slate-900 sticky left-12 bg-white z-10 border-r border-slate-100">
                        <div>{staff.employeeName}</div>
                        <div className="text-[10px] text-slate-400">{staff.department}</div>
                      </td>
                      {DAYS_IN_VIEW.map((day) => (
                        <td key={day} className="py-1 px-1">
                          {renderCellBadge(staff.days[day])}
                        </td>
                      ))}
                      <td className="py-2 px-2 font-mono font-bold text-emerald-700 bg-emerald-50/40 border-l border-slate-100">
                        {staff.totalPresent}
                      </td>
                      <td className="py-2 px-2 font-mono font-bold text-rose-700 bg-rose-50/40">
                        {staff.totalAbsent}
                      </td>
                      <td className="py-2 px-2 font-mono font-bold text-blue-700 bg-blue-50/40">
                        {staff.totalLeave}
                      </td>
                      <td
                        className={`py-2 px-2.5 font-mono font-bold border-l border-slate-100 ${
                          isBelow75 ? "text-rose-700 bg-rose-50" : "text-emerald-700 bg-slate-50/60"
                        }`}
                      >
                        {staff.attendancePercentage.toFixed(1)}%
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

