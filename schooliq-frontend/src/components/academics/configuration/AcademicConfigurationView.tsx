"use client";

import React, { useState, useRef } from "react";
import {
  Sliders,
  Calendar,
  Layers,
  Award,
  Clock,
  CalendarDays,
  Plus,
  CheckCircle2,
  AlertCircle,
  Edit2,
  Save,
  Info,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { AcademicsNav } from "@/components/academics/AcademicsNav";
import {
  MOCK_ACADEMIC_SESSIONS,
  MOCK_ACADEMIC_TERMS,
  MOCK_GRADE_SCALES,
  MOCK_BELL_PERIODS,
} from "@/data/academics/mockData";
import {
  AcademicSession,
  AcademicTerm,
  GradeScaleItem,
  BellPeriod,
} from "@/types/academics";

export const AcademicConfigurationView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<
    "sessions" | "terms" | "grading" | "bell" | "working-days"
  >("sessions");
  const nextIdRef = useRef(100);

  // Local state for interactive editing
  const [sessions, setSessions] = useState<AcademicSession[]>(MOCK_ACADEMIC_SESSIONS);
  const [terms, setTerms] = useState<AcademicTerm[]>(MOCK_ACADEMIC_TERMS);
  const [gradeScales, setGradeScales] = useState<GradeScaleItem[]>(MOCK_GRADE_SCALES);
  const [bellPeriods, setBellPeriods] = useState<BellPeriod[]>(MOCK_BELL_PERIODS);

  // Modal states
  const [isSessionModalOpen, setIsSessionModalOpen] = useState(false);
  const [newSessionName, setNewSessionName] = useState("");
  const [newSessionStart, setNewSessionStart] = useState("");
  const [newSessionEnd, setNewSessionEnd] = useState("");
  const [newSessionDays, setNewSessionDays] = useState("225");

  const [isTermModalOpen, setIsTermModalOpen] = useState(false);
  const [newTermName, setNewTermName] = useState("");
  const [newTermWeightage, setNewTermWeightage] = useState("50");
  const [newTermStart, setNewTermStart] = useState("");
  const [newTermEnd, setNewTermEnd] = useState("");

  const [isGradeModalOpen, setIsGradeModalOpen] = useState(false);
  const [editingGrade, setEditingGrade] = useState<GradeScaleItem | null>(null);

  // Active Session logic
  const handleSetActiveSession = (id: string) => {
    setSessions((prev) =>
      prev.map((s) => ({
        ...s,
        isCurrent: s.id === id,
        status: s.id === id ? "Active" : s.status === "Active" ? "Upcoming" : s.status,
      }))
    );
  };

  const handleCreateSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSessionName || !newSessionStart || !newSessionEnd) return;

    const newSession: AcademicSession = {
      id: `ses-${++nextIdRef.current}`,
      name: newSessionName,
      startDate: newSessionStart,
      endDate: newSessionEnd,
      isCurrent: false,
      status: "Upcoming",
      totalInstructionalDays: parseInt(newSessionDays) || 220,
    };

    setSessions((prev) => [newSession, ...prev]);
    setIsSessionModalOpen(false);
    setNewSessionName("");
    setNewSessionStart("");
    setNewSessionEnd("");
  };

  const handleCreateTerm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTermName || !newTermStart || !newTermEnd) return;

    const newTerm: AcademicTerm = {
      id: `term-${++nextIdRef.current}`,
      sessionId: "ses-2026",
      name: newTermName,
      startDate: newTermStart,
      endDate: newTermEnd,
      weightagePercentage: parseInt(newTermWeightage) || 50,
      status: "Upcoming",
    };

    setTerms((prev) => [...prev, newTerm]);
    setIsTermModalOpen(false);
    setNewTermName("");
    setNewTermStart("");
    setNewTermEnd("");
  };

  const totalTermWeightage = terms.reduce((acc, t) => acc + t.weightagePercentage, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Academic Configuration"
        subtitle="Manage academic calendar, sessions, evaluation terms, CBSE grading scales, and master bell periods."
        badge={
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold shadow-2xs">
            <Sliders className="h-3.5 w-3.5" /> Core Academic Engine
          </span>
        }
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => alert("Academic rules & NEP 2020 compliance synchronized.")}
            >
              Verify NEP Compliance
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                if (activeTab === "sessions") setIsSessionModalOpen(true);
                else if (activeTab === "terms") setIsTermModalOpen(true);
                else setActiveTab("sessions");
              }}
            >
              <Plus className="h-4 w-4 mr-1.5" />
              {activeTab === "terms" ? "New Term" : "New Academic Session"}
            </Button>
          </div>
        }
      />

      {/* Sub Navigation */}
      <AcademicsNav />

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab("sessions")}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold transition-all border-b-2 -mb-px ${
            activeTab === "sessions"
              ? "border-blue-600 text-blue-600 bg-blue-50/40 rounded-t-lg"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Calendar className="h-4 w-4" /> Academic Sessions ({sessions.length})
        </button>

        <button
          onClick={() => setActiveTab("terms")}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold transition-all border-b-2 -mb-px ${
            activeTab === "terms"
              ? "border-blue-600 text-blue-600 bg-blue-50/40 rounded-t-lg"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Layers className="h-4 w-4" /> Evaluation Terms & Semesters ({terms.length})
        </button>

        <button
          onClick={() => setActiveTab("grading")}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold transition-all border-b-2 -mb-px ${
            activeTab === "grading"
              ? "border-blue-600 text-blue-600 bg-blue-50/40 rounded-t-lg"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Award className="h-4 w-4" /> CBSE 9-Point Grading Scale
        </button>

        <button
          onClick={() => setActiveTab("bell")}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold transition-all border-b-2 -mb-px ${
            activeTab === "bell"
              ? "border-blue-600 text-blue-600 bg-blue-50/40 rounded-t-lg"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Clock className="h-4 w-4" /> Bell Periods & Schedule
        </button>

        <button
          onClick={() => setActiveTab("working-days")}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold transition-all border-b-2 -mb-px ${
            activeTab === "working-days"
              ? "border-blue-600 text-blue-600 bg-blue-50/40 rounded-t-lg"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <CalendarDays className="h-4 w-4" /> Working Days & Week Cycle
        </button>
      </div>

      {/* TAB 1: ACADEMIC SESSIONS */}
      {activeTab === "sessions" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {sessions.map((sess) => (
              <Card
                key={sess.id}
                className={`relative transition-all duration-200 border-2 ${
                  sess.isCurrent
                    ? "border-blue-500/80 shadow-md ring-2 ring-blue-500/20 bg-blue-50/10"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <CardHeader className="pb-3 flex flex-row items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-lg font-bold text-slate-900">
                        {sess.name}
                      </CardTitle>
                      {sess.isCurrent && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold uppercase tracking-wide">
                          Active Session
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {sess.startDate} to {sess.endDate}
                    </p>
                  </div>
                  <StatusBadge
                    status={
                      sess.status === "Active"
                        ? "success"
                        : sess.status === "Upcoming"
                        ? "info"
                        : "default"
                    }
                  >
                    {sess.status}
                  </StatusBadge>
                </CardHeader>
                <CardContent className="space-y-3 pt-0">
                  <div className="bg-slate-50 rounded-lg p-3 border border-slate-100 flex items-center justify-between">
                    <div>
                      <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                        Instructional Days
                      </p>
                      <p className="text-base font-bold text-slate-900">
                        {sess.totalInstructionalDays} Days
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                        CBSE Compliance
                      </p>
                      <p className="text-xs font-bold text-emerald-700 flex items-center gap-1 justify-end">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> &gt; 220 Days
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    {!sess.isCurrent ? (
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full text-xs"
                        onClick={() => handleSetActiveSession(sess.id)}
                      >
                        Set as Active Session
                      </Button>
                    ) : (
                      <div className="w-full text-center py-1.5 text-xs font-bold text-blue-700 bg-blue-50 rounded-md border border-blue-200">
                        Current System Session
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="bg-slate-50/50 border-dashed border-slate-300">
            <CardContent className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-lg bg-blue-100/80 text-blue-700">
                  <Info className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    Academic Year Rollover Guidelines
                  </h4>
                  <p className="text-xs text-slate-600 max-w-2xl mt-0.5">
                    Activating a new session automatically unlocks class promotion, subject syllabus
                    mapping, and registration for prospective admissions while preserving complete
                    historical grades and attendance.
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="shrink-0"
                onClick={() => setIsSessionModalOpen(true)}
              >
                <Plus className="h-4 w-4 mr-1.5" /> Add Academic Session
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 2: TERMS & SEMESTERS */}
      {activeTab === "terms" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Evaluation Weightage Balance</h3>
              <p className="text-xs text-slate-500">
                Sum of term weightages for Active Session (2026-2027) must total 100%.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <span className="text-xs font-bold text-slate-600">Total Allocation: </span>
                <span
                  className={`text-sm font-extrabold ${
                    totalTermWeightage === 100 ? "text-emerald-600" : "text-amber-600"
                  }`}
                >
                  {totalTermWeightage}%
                </span>
              </div>
              {totalTermWeightage === 100 ? (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Balanced
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                  <AlertCircle className="h-3.5 w-3.5" /> Adjust Weightage
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {terms.map((term, idx) => (
              <Card key={term.id} className="border-slate-200">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <div>
                    <span className="text-[10px] font-extrabold text-blue-600 uppercase tracking-widest">
                      Term 0{idx + 1}
                    </span>
                    <CardTitle className="text-base font-bold text-slate-900">
                      {term.name}
                    </CardTitle>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {term.startDate} to {term.endDate}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-black text-slate-900">
                      {term.weightagePercentage}%
                    </span>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Weightage</p>
                  </div>
                </CardHeader>
                <CardContent className="pt-2">
                  <div className="w-full bg-slate-100 rounded-full h-2 mb-3 overflow-hidden">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all"
                      style={{ width: `${term.weightagePercentage}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                    <StatusBadge
                      status={
                        term.status === "In Progress"
                          ? "success"
                          : term.status === "Upcoming"
                          ? "info"
                          : "default"
                      }
                    >
                      {term.status}
                    </StatusBadge>
                    <span className="text-[11px] font-semibold text-slate-400">
                      Periodic Assessment & Term End Exam
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: CBSE 9-POINT GRADING SCALE */}
      {activeTab === "grading" && (
        <Card className="border-slate-200">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base font-bold text-slate-900">
                CBSE Secondary & Senior Secondary 9-Point Scale
              </CardTitle>
              <p className="text-xs text-slate-500 mt-0.5">
                Official CBSE examination grading matrix mapped with Grade Points and Positional
                Descriptors.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                Passing Cutoff: Grade D (33%)
              </span>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-4">Grade</th>
                    <th className="py-3 px-4">Marks Range</th>
                    <th className="py-3 px-4">Grade Point (GP)</th>
                    <th className="py-3 px-4">Qualitative Descriptor</th>
                    <th className="py-3 px-4">Evaluation Result</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {gradeScales.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-900">
                        <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-blue-50 text-blue-700 font-black text-sm border border-blue-200">
                          {item.grade}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-700">
                        {item.minScore}% — {item.maxScore}%
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900">
                        {item.gradePoint.toFixed(1)}
                      </td>
                      <td className="py-3 px-4 text-slate-600 font-medium">
                        {item.description}
                      </td>
                      <td className="py-3 px-4">
                        {item.grade === "E" ? (
                          <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-bold">
                            Essential Repeat
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                            Qualified / Pass
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 px-2 text-slate-500 hover:text-blue-600"
                          onClick={() => {
                            setEditingGrade(item);
                            setIsGradeModalOpen(true);
                          }}
                        >
                          <Edit2 className="h-3.5 w-3.5 mr-1" /> Edit
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* TAB 4: BELL PERIODS & SCHEDULE */}
      {activeTab === "bell" && (
        <Card className="border-slate-200">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base font-bold text-slate-900">
                Daily Master Bell Schedule
              </CardTitle>
              <p className="text-xs text-slate-500 mt-0.5">
                Standard instructional periods, morning assembly, and break timings.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const newPeriodNumber = bellPeriods.length + 1;
                setBellPeriods((prev) => [
                  ...prev,
                  {
                    periodNumber: newPeriodNumber,
                    label: `Period ${newPeriodNumber}`,
                    startTime: "03:15 PM",
                    endTime: "04:00 PM",
                    isBreak: false,
                  },
                ]);
              }}
            >
              <Plus className="h-4 w-4 mr-1.5" /> Add Period
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-4">Period</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Start Time</th>
                    <th className="py-3 px-4">End Time</th>
                    <th className="py-3 px-4">Duration</th>
                    <th className="py-3 px-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bellPeriods.map((bp, i) => (
                    <tr
                      key={i}
                      className={bp.isBreak ? "bg-amber-50/40 font-semibold" : "hover:bg-slate-50/60"}
                    >
                      <td className="py-3 px-4 font-bold text-slate-900 flex items-center gap-2">
                        <Clock
                          className={`h-4 w-4 ${
                            bp.isBreak ? "text-amber-600" : "text-blue-600"
                          }`}
                        />
                        {bp.label}
                      </td>
                      <td className="py-3 px-4">
                        {bp.isBreak ? (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                            {bp.breakName || "Recess"}
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold">
                            Instructional
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-700 font-medium">{bp.startTime}</td>
                      <td className="py-3 px-4 text-slate-700 font-medium">{bp.endTime}</td>
                      <td className="py-3 px-4 font-semibold text-slate-800">
                        {bp.isBreak ? "30 mins" : "45 mins"}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <span className="text-emerald-600 font-bold text-[11px]">Active</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* TAB 5: WORKING DAYS & WEEK CYCLE */}
      {activeTab === "working-days" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-base font-bold text-slate-900">
                Weekly Operating Schedule
              </CardTitle>
              <p className="text-xs text-slate-500">
                Configure standard instructional days and half-day periods.
              </p>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { day: "Monday", status: "Full Day", periods: "8 Periods (08:30 AM - 03:15 PM)", active: true },
                { day: "Tuesday", status: "Full Day", periods: "8 Periods (08:30 AM - 03:15 PM)", active: true },
                { day: "Wednesday", status: "Full Day", periods: "8 Periods (08:30 AM - 03:15 PM)", active: true },
                { day: "Thursday", status: "Full Day", periods: "8 Periods (08:30 AM - 03:15 PM)", active: true },
                { day: "Friday", status: "Full Day", periods: "8 Periods (08:30 AM - 03:15 PM)", active: true },
                { day: "Saturday", status: "Alternate Half Day", periods: "4 Periods (1st & 3rd Sat)", active: true },
                { day: "Sunday", status: "Weekly Holiday", periods: "Non-Instructional", active: false },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:border-slate-200 bg-white"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        item.active ? "bg-emerald-500" : "bg-slate-300"
                      }`}
                    />
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">{item.day}</h4>
                      <p className="text-[11px] text-slate-500">{item.periods}</p>
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                      item.active
                        ? "bg-slate-100 text-slate-700"
                        : "bg-rose-50 text-rose-700"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-base font-bold text-slate-900">
                Instructional Quotas & NEP Standards
              </CardTitle>
              <p className="text-xs text-slate-500">
                Statutory academic requirements and instructional hours breakdown.
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-slate-600">Minimum Annual Working Days</span>
                  <span className="font-bold text-slate-900">220 Days</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-slate-600">Configured Instructional Days</span>
                  <span className="font-bold text-emerald-600">225 Days (Compliant)</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-slate-600">Annual Instructional Hours</span>
                  <span className="font-bold text-slate-900">1,200 Hours</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-slate-600">CPD Teacher Training Quota</span>
                  <span className="font-bold text-blue-600">50 Hours / Teacher</span>
                </div>
              </div>

              <div className="p-3 bg-blue-50/50 rounded-lg border border-blue-100 flex items-start gap-2.5">
                <Info className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                <p className="text-xs text-blue-900 leading-relaxed">
                  Automatic holiday adjustments take into account national gazetted holidays,
                  regional festival breaks, and winter/summer vacation blocks.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* CREATE SESSION MODAL */}
      <Modal
        isOpen={isSessionModalOpen}
        onClose={() => setIsSessionModalOpen(false)}
        title="Create New Academic Session"
      >
        <form onSubmit={handleCreateSession} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Session Name (e.g. 2028-2029)
            </label>
            <Input
              value={newSessionName}
              onChange={(e) => setNewSessionName(e.target.value)}
              placeholder="YYYY-YYYY"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Start Date</label>
              <Input
                type="date"
                value={newSessionStart}
                onChange={(e) => setNewSessionStart(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">End Date</label>
              <Input
                type="date"
                value={newSessionEnd}
                onChange={(e) => setNewSessionEnd(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Instructional Days Target
            </label>
            <Input
              type="number"
              value={newSessionDays}
              onChange={(e) => setNewSessionDays(e.target.value)}
              placeholder="220"
              required
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsSessionModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              <Save className="h-4 w-4 mr-1.5" /> Save Session
            </Button>
          </div>
        </form>
      </Modal>

      {/* CREATE TERM MODAL */}
      <Modal
        isOpen={isTermModalOpen}
        onClose={() => setIsTermModalOpen(false)}
        title="Add Evaluation Term"
      >
        <form onSubmit={handleCreateTerm} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Term Name</label>
            <Input
              value={newTermName}
              onChange={(e) => setNewTermName(e.target.value)}
              placeholder="e.g. Term 3 or Mid-Term Assessment"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Start Date</label>
              <Input
                type="date"
                value={newTermStart}
                onChange={(e) => setNewTermStart(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">End Date</label>
              <Input
                type="date"
                value={newTermEnd}
                onChange={(e) => setNewTermEnd(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Weightage Percentage (%)
            </label>
            <Input
              type="number"
              value={newTermWeightage}
              onChange={(e) => setNewTermWeightage(e.target.value)}
              placeholder="50"
              required
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsTermModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              <Save className="h-4 w-4 mr-1.5" /> Save Term
            </Button>
          </div>
        </form>
      </Modal>

      {/* EDIT GRADE MODAL */}
      <Modal
        isOpen={isGradeModalOpen}
        onClose={() => setIsGradeModalOpen(false)}
        title={editingGrade ? `Edit Grade Range ${editingGrade.grade}` : "Edit Grade"}
      >
        {editingGrade && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setGradeScales((prev) =>
                prev.map((g) => (g.id === editingGrade.id ? editingGrade : g))
              );
              setIsGradeModalOpen(false);
            }}
            className="space-y-4"
          >
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Min Score (%)
                </label>
                <Input
                  type="number"
                  value={editingGrade.minScore}
                  onChange={(e) =>
                    setEditingGrade({ ...editingGrade, minScore: parseInt(e.target.value) || 0 })
                  }
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Max Score (%)
                </label>
                <Input
                  type="number"
                  value={editingGrade.maxScore}
                  onChange={(e) =>
                    setEditingGrade({ ...editingGrade, maxScore: parseInt(e.target.value) || 0 })
                  }
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Grade Point (GP)
              </label>
              <Input
                type="number"
                step="0.1"
                value={editingGrade.gradePoint}
                onChange={(e) =>
                  setEditingGrade({
                    ...editingGrade,
                    gradePoint: parseFloat(e.target.value) || 0,
                  })
                }
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Qualitative Descriptor
              </label>
              <Input
                value={editingGrade.description}
                onChange={(e) =>
                  setEditingGrade({ ...editingGrade, description: e.target.value })
                }
                required
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsGradeModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                <Save className="h-4 w-4 mr-1.5" /> Update Grade
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

