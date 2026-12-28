"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  FileText,
  Loader2,
  Mail,
  MessageCircle,
  Printer,
  Search,
  Send,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { getActiveAuthSession } from "@/services/masterAdminStore";
import { useToast } from "@/components/ui/Toast";

type SchoolSection = { id: string; name: string };
type SchoolClass = { id: string; name: string; sections?: SchoolSection[] };

type FeeClearanceStudent = {
  studentId: string;
  studentName: string;
  admissionNo: string;
  rollNumber: string;
  classId: string;
  sectionId: string;
  className: string;
  sectionName: string;
  photoUrl: string | null;
  parentPhone: string;
  parentEmail: string;
  parentName: string;
  paidAmount: number;
  dueAmount: number;
  feeStatus: "CLEARED" | "PARTIAL" | "DUE";
  admitEligible: boolean;
  admitSentAt: string | null;
  admitSentChannels: string[];
  admitDocType: string | null;
  admitExamName: string | null;
  autoSentAfterPayment: boolean;
  demandSentAt: string | null;
  demandChannels: string[];
  paymentLinkUrl: string | null;
  paymentLinkId: string | null;
};

type FeeClearanceResponse = {
  summary: {
    totalStudents: number;
    feeCleared: number;
    dueFeeStudents: number;
    eligibleForAdmitCard: number;
    clearedPercent: number;
  };
  students: FeeClearanceStudent[];
};

type ScheduleRow = { subject: string; date: string; time: string };

const DOC_TYPES = ["Admit Card", "Roll Number Slip", "Date Sheet"] as const;

export const SendAdmitCardView: React.FC = () => {
  const { success: showSuccess, error: showError } = useToast();

  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>("");
  const [selectedSectionId, setSelectedSectionId] = useState<string>("ALL");
  const [docType, setDocType] = useState<string>("Admit Card");
  const [examName, setExamName] = useState<string>("Annual Examination 2026-27");
  const [feeFilter, setFeeFilter] = useState<"ALL" | "CLEARED" | "DUE">("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const [loading, setLoading] = useState<boolean>(false);
  const [busyStudentId, setBusyStudentId] = useState<string | null>(null);

  const [students, setStudents] = useState<FeeClearanceStudent[]>([]);
  const [scheduleRows, setScheduleRows] = useState<ScheduleRow[]>([]);
  const [demandPreviewStudent, setDemandPreviewStudent] = useState<FeeClearanceStudent | null>(null);

  const authSession = useMemo(() => getActiveAuthSession(), []);
  const schoolName = authSession?.tenant?.name || "School";
  const schoolCode = authSession?.tenant?.schoolCode || "SCHOOL";

  // Load classes & sections from /api/examinations/context
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/examinations/context", {
          credentials: "include",
          cache: "no-store",
        });
        if (!res.ok) return;
        const json = (await res.json()) as { classes?: SchoolClass[] };
        const rawList = Array.isArray(json.classes) ? json.classes : [];
        // Deduplicate classes by name while preserving sections
        const byName = new Map<string, SchoolClass>();
        for (const cls of rawList) {
          const key = (cls.name || "").trim().toLowerCase();
          if (!key) continue;
          const existing = byName.get(key);
          if (!existing) {
            byName.set(key, {
              id: cls.id,
              name: cls.name,
              sections: Array.isArray(cls.sections) ? [...cls.sections] : [],
            });
          } else if (Array.isArray(cls.sections)) {
            const seenSec = new Set((existing.sections || []).map((s) => s.id));
            for (const sec of cls.sections) {
              if (!seenSec.has(sec.id)) {
                existing.sections = [...(existing.sections || []), sec];
                seenSec.add(sec.id);
              }
            }
          }
        }
        const list = Array.from(byName.values());
        if (!active) return;
        setClasses(list);
        if (list.length > 0) {
          setSelectedClassId(list[0].id);
        }
      } catch {
        // Ignore network errors on initial load
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const selectedClass = useMemo(
    () => classes.find((c) => c.id === selectedClassId) || null,
    [classes, selectedClassId]
  );
  const sections = useMemo(() => selectedClass?.sections || [], [selectedClass]);

  // Auto-load saved schedule/examName from Generate Admit Card studio for selected class & section
  useEffect(() => {
    if (!selectedClass) return;
    const raf = requestAnimationFrame(() => {
      const prefix = `schooliq_admit_studio_${schoolCode}_`
        .toLowerCase()
        .replace(/[^a-z0-9_]+/g, "_");
      try {
        const secObj = sections.find((s) => s.id === selectedSectionId);
        const targetSec = secObj?.name?.toLowerCase() || "";
        const targetCls = selectedClass.name.toLowerCase();
        for (let i = 0; i < localStorage.length; i += 1) {
          const key = localStorage.key(i);
          if (!key || !key.startsWith(prefix)) continue;
          const raw = localStorage.getItem(key);
          if (!raw) continue;
          const parsed = JSON.parse(raw) as {
            className?: string;
            sectionName?: string;
            docType?: string;
            examName?: string;
            rows?: Array<{
              subject?: string;
              date?: string;
              startTime?: string;
              endTime?: string;
            }>;
          };
          const clsMatch = (parsed.className || "").toLowerCase() === targetCls;
          const secMatch =
            !targetSec ||
            (parsed.sectionName || "").toLowerCase().includes(targetSec) ||
            (parsed.sectionName || "").toLowerCase() === "all";
          if (clsMatch && secMatch) {
            if (parsed.examName) setExamName(parsed.examName);
            if (Array.isArray(parsed.rows)) {
              setScheduleRows(
                parsed.rows
                  .filter((r) => r.subject)
                  .map((r) => ({
                    subject: String(r.subject || ""),
                    date: String(r.date || "TBA"),
                    time: [r.startTime, r.endTime].filter(Boolean).join(" - ") || "09:00 AM",
                  }))
              );
            }
            return;
          }
        }
        setScheduleRows([]);
      } catch {
        setScheduleRows([]);
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [selectedClass, selectedSectionId, sections, schoolCode]);

  const loadFeeClearance = useCallback(async () => {
    if (!selectedClassId) return;
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("classId", selectedClassId);
      if (selectedSectionId && selectedSectionId !== "ALL") {
        params.set("sectionId", selectedSectionId);
      }
      if (searchQuery.trim()) {
        params.set("search", searchQuery.trim());
      }
      const res = await fetch(`/api/report-card/fee-clearance?${params.toString()}`, {
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(err.message || "Failed to load student fee status");
      }
      const data = (await res.json()) as FeeClearanceResponse;
      setStudents(Array.isArray(data.students) ? data.students : []);
    } catch (err) {
      showError(err instanceof Error ? err.message : "Could not load students");
    } finally {
      setLoading(false);
    }
  }, [selectedClassId, selectedSectionId, searchQuery, showError]);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      void loadFeeClearance();
    });
    return () => cancelAnimationFrame(raf);
  }, [loadFeeClearance]);

  const defaultChannels: Array<"WHATSAPP" | "EMAIL"> = ["WHATSAPP", "EMAIL"];

  const visibleStudents = useMemo(() => {
    if (feeFilter === "ALL") return students;
    if (feeFilter === "CLEARED") return students.filter((s) => s.feeStatus === "CLEARED");
    return students.filter((s) => s.feeStatus !== "CLEARED");
  }, [students, feeFilter]);

  const kpis = useMemo(() => {
    const total = students.length;
    const paid = students.filter((s) => s.feeStatus === "CLEARED").length;
    const pending = students.filter((s) => s.feeStatus !== "CLEARED").length;
    const sent = students.filter((s) => Boolean(s.admitSentAt)).length;
    const totalDueAmount = students.reduce((acc, s) => acc + (s.dueAmount || 0), 0);
    return { total, paid, pending, sent, totalDueAmount };
  }, [students]);

  const handleSendAdmitCards = async (
    studentIds: string[],
    channelsOverride?: Array<"WHATSAPP" | "EMAIL">
  ) => {
    const channelsToUse = channelsOverride?.length ? channelsOverride : defaultChannels;
    if (channelsToUse.length === 0) {
      showError("Select at least one channel (WhatsApp or Email).");
      return;
    }
    if (studentIds.length === 0) return;

    if (studentIds.length === 1) setBusyStudentId(studentIds[0]);

    try {
      const res = await fetch("/api/report-card/send-admit-card/dispatch", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentIds,
          docType,
          examName,
          channels: channelsToUse,
          scheduleRows,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        sentCount?: number;
        blockedDueCount?: number;
        message?: string;
      };
      if (!res.ok) throw new Error(json.message || "Failed to send admit cards");
      showSuccess(
        `${docType} sent successfully to ${json.sentCount ?? studentIds.length} student(s)${
          json.blockedDueCount ? ` (${json.blockedDueCount} skipped due to pending fees)` : ""
        }.`
      );
      await loadFeeClearance();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Dispatch failed");
    } finally {
      setBusyStudentId(null);
    }
  };

  const handleSendDemandReceipts = async (
    studentIds: string[],
    channelsOverride?: Array<"WHATSAPP" | "EMAIL">
  ) => {
    const channelsToUse = channelsOverride?.length ? channelsOverride : defaultChannels;
    if (channelsToUse.length === 0) {
      showError("Select at least one channel (WhatsApp or Email).");
      return;
    }
    if (studentIds.length === 0) return;

    if (studentIds.length === 1) setBusyStudentId(studentIds[0]);

    try {
      const res = await fetch("/api/report-card/send-admit-card/send-demand", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentIds,
          channels: channelsToUse,
          examName,
          originUrl: typeof window !== "undefined" ? window.location.origin : undefined,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        sentCount?: number;
        message?: string;
      };
      if (!res.ok) throw new Error(json.message || "Failed to send demand receipt");
      showSuccess(
        `Pending Fee Demand Receipt & Payment Link sent to ${json.sentCount ?? studentIds.length} parent(s).`
      );
      await loadFeeClearance();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Demand receipt send failed");
    } finally {
      setBusyStudentId(null);
    }
  };

  const handleMarkPaidAndAutoSend = async (stu: FeeClearanceStudent) => {
    setBusyStudentId(stu.studentId);
    try {
      const res = await fetch("/api/report-card/send-admit-card/mark-paid-and-send", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: stu.studentId,
          paymentMode: "PAYMENT_LINK_VERIFIED",
          docType,
          examName,
          channels: ["WHATSAPP", "EMAIL"],
          scheduleRows,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        admitAutoSent?: boolean;
        message?: string;
      };
      if (!res.ok) throw new Error(json.message || "Failed to verify payment");
      showSuccess(
        `Fee marked PAID in ERP for ${stu.studentName} & ${docType} auto-sent successfully!`
      );
      await loadFeeClearance();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Verification failed");
    } finally {
      setBusyStudentId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* TOP FILTER & DISPATCH CONTROL BAR */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#243456] dark:bg-[#111B30] print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5 dark:border-[#243456]">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
              <Send className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold text-slate-900 dark:text-white">
                Send Admit Card / Roll Slip / Datesheet
              </h1>
            </div>
          </div>
        </div>

        {/* Selectors Row */}
        <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div>
            <label className="mb-1 block text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400">
              Document Type
            </label>
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs font-bold text-slate-800 outline-none focus:border-blue-500 dark:border-[#2A3B5F] dark:bg-[#0D1628] dark:text-white"
            >
              {DOC_TYPES.map((dt) => (
                <option key={dt} value={dt}>
                  {dt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400">
              Class
            </label>
            <select
              value={selectedClassId}
              onChange={(e) => {
                setSelectedClassId(e.target.value);
                setSelectedSectionId("ALL");
              }}
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs font-bold text-slate-800 outline-none focus:border-blue-500 dark:border-[#2A3B5F] dark:bg-[#0D1628] dark:text-white"
            >
              {classes.length === 0 && <option value="">Loading classes...</option>}
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400">
              Section
            </label>
            <select
              value={selectedSectionId}
              onChange={(e) => setSelectedSectionId(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs font-bold text-slate-800 outline-none focus:border-blue-500 dark:border-[#2A3B5F] dark:bg-[#0D1628] dark:text-white"
            >
              <option value="ALL">All Sections</option>
              {sections.map((sec) => (
                <option key={sec.id} value={sec.id}>
                  {sec.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400">
              Exam Name
            </label>
            <input
              value={examName}
              onChange={(e) => setExamName(e.target.value)}
              placeholder="e.g. Annual Examination"
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs font-bold text-slate-800 outline-none focus:border-blue-500 dark:border-[#2A3B5F] dark:bg-[#0D1628] dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400">
              Fee Status
            </label>
            <select
              value={feeFilter}
              onChange={(e) => setFeeFilter(e.target.value as "ALL" | "CLEARED" | "DUE")}
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs font-bold text-slate-800 outline-none focus:border-blue-500 dark:border-[#2A3B5F] dark:bg-[#0D1628] dark:text-white"
            >
              <option value="ALL">All ({kpis.total})</option>
              <option value="CLEARED">Paid Fee ({kpis.paid})</option>
              <option value="DUE">Pending Fee ({kpis.pending})</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400">
              Search Student
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Name / Adm No..."
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-8 pr-3 text-xs font-bold text-slate-800 outline-none focus:border-blue-500 dark:border-[#2A3B5F] dark:bg-[#0D1628] dark:text-white"
              />
            </div>
          </div>
        </div>
      </div>

      {/* KPI STRIP */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 print:hidden">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#243456] dark:bg-[#111B30]">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
            Total Students
          </p>
          <p className="mt-1 text-2xl font-black text-slate-900 dark:text-white">{kpis.total}</p>
          <p className="mt-0.5 text-[11px] font-medium text-slate-500">
            {selectedClass?.name || "Class"} {selectedSectionId === "ALL" ? "(All)" : ""}
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/50 p-4 shadow-sm dark:border-emerald-500/30 dark:bg-emerald-500/10">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            Fee Paid (Admit Ready)
          </p>
          <p className="mt-1 text-2xl font-black text-emerald-700 dark:text-emerald-300">
            {kpis.paid}
          </p>
          <p className="mt-0.5 text-[11px] font-semibold text-emerald-600/80 dark:text-emerald-300/80">
            Eligible for {docType}
          </p>
        </div>

        <div className="rounded-2xl border border-rose-200/80 bg-rose-50/50 p-4 shadow-sm dark:border-rose-500/30 dark:bg-rose-500/10">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-rose-700 dark:text-rose-300">
            Fee Pending
          </p>
          <p className="mt-1 text-2xl font-black text-rose-700 dark:text-rose-300">
            {kpis.pending}
          </p>
          <p className="mt-0.5 text-[11px] font-semibold text-rose-600/80 dark:text-rose-300/80">
            Due: ₹{kpis.totalDueAmount.toLocaleString("en-IN")}
          </p>
        </div>

        <div className="rounded-2xl border border-blue-200/80 bg-blue-50/50 p-4 shadow-sm dark:border-blue-500/30 dark:bg-blue-500/10">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-blue-700 dark:text-blue-300">
            Admit Card Sent
          </p>
          <p className="mt-1 text-2xl font-black text-blue-700 dark:text-blue-300">{kpis.sent}</p>
          <p className="mt-0.5 text-[11px] font-semibold text-blue-600/80 dark:text-blue-300/80">
            Dispatched via WhatsApp / Email
          </p>
        </div>
      </div>

      {/* STUDENTS LEDGER TABLE */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-[#243456] dark:bg-[#111B30] print:hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[10.5px] font-extrabold uppercase tracking-wider text-slate-500 dark:border-[#243456] dark:bg-[#0D1628] dark:text-slate-400">
                <th className="px-4 py-3">Student</th>
                <th className="px-3 py-3">Parent & Contact</th>
                <th className="px-3 py-3">Fee Status</th>
                <th className="px-3 py-3">Delivery / Link Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#243456]">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-xs font-bold text-slate-400">
                    <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-blue-600" />
                    Loading student fee clearance & dispatch status...
                  </td>
                </tr>
              ) : visibleStudents.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-xs font-bold text-slate-400">
                    No students found for the selected class, section, or filter.
                  </td>
                </tr>
              ) : (
                visibleStudents.map((stu) => {
                  const isBusy = busyStudentId === stu.studentId;
                  const isPaid = stu.feeStatus === "CLEARED";

                  return (
                    <tr
                      key={stu.studentId}
                      className="transition-colors hover:bg-slate-50/70 dark:hover:bg-[#16223D]"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-slate-100 dark:border-[#2A3B5F] dark:bg-[#0D1628]">
                            {stu.photoUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={stu.photoUrl}
                                alt={stu.studentName}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <User className="h-4 w-4 text-slate-400" />
                            )}
                          </div>
                          <div>
                            <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                              {stu.studentName}
                            </p>
                            <p className="text-[11px] font-semibold text-slate-500">
                              Adm: {stu.admissionNo} · Roll: {stu.rollNumber} · {stu.className}{" "}
                              {stu.sectionName}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-3">
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                          {stu.parentName || "Parent"}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {stu.parentPhone || "No phone"} · {stu.parentEmail || "No email"}
                        </p>
                      </td>

                      <td className="px-3 py-3">
                        {isPaid ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-extrabold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            PAID (₹{stu.paidAmount.toLocaleString("en-IN")})
                          </span>
                        ) : (
                          <div>
                            <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-extrabold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
                              <Clock className="h-3.5 w-3.5" />
                              {stu.feeStatus === "PARTIAL" ? "PARTIAL" : "PENDING"} · Due ₹
                              {stu.dueAmount.toLocaleString("en-IN")}
                            </span>
                            {stu.paidAmount > 0 && (
                              <p className="mt-0.5 text-[10px] font-semibold text-slate-400">
                                Paid: ₹{stu.paidAmount.toLocaleString("en-IN")}
                              </p>
                            )}
                          </div>
                        )}
                      </td>

                      <td className="px-3 py-3">
                        {stu.admitSentAt ? (
                          <div>
                            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-extrabold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
                              <ShieldCheck className="h-3.5 w-3.5" />
                              Admit Sent Successfully
                            </span>
                            <p className="mt-0.5 text-[10px] font-medium text-slate-400">
                              {stu.admitSentChannels.join(" + ")}{" "}
                              {stu.autoSentAfterPayment ? "· Auto-Sent on Payment" : ""}
                            </p>
                          </div>
                        ) : stu.demandSentAt ? (
                          <div>
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-extrabold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                              <CreditCard className="h-3.5 w-3.5" />
                              Demand + Pay Link Sent
                            </span>
                            {stu.paymentLinkUrl && (
                              <a
                                href={stu.paymentLinkUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-0.5 inline-flex items-center gap-1 text-[10.5px] font-bold text-blue-600 hover:underline"
                              >
                                Open Pay Link <ExternalLink className="h-2.5 w-2.5" />
                              </a>
                            )}
                          </div>
                        ) : (
                          <span className="text-[11px] font-semibold text-slate-400">
                            Not Dispatched Yet
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {isPaid ? (
                            <>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleSendAdmitCards([stu.studentId], ["WHATSAPP"])}
                                title={`Send ${docType} on WhatsApp`}
                                className="no-btn-anim inline-flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 transition hover:bg-emerald-600 hover:text-white disabled:opacity-50 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300"
                              >
                                {isBusy ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <MessageCircle className="h-4 w-4" />
                                )}
                              </button>

                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleSendAdmitCards([stu.studentId], ["EMAIL"])}
                                title={`Send ${docType} on Email`}
                                className="no-btn-anim inline-flex h-8 w-8 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 text-blue-700 transition hover:bg-blue-600 hover:text-white disabled:opacity-50 dark:border-blue-500/40 dark:bg-blue-500/15 dark:text-blue-300"
                              >
                                <Mail className="h-4 w-4" />
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  handleSendDemandReceipts([stu.studentId], ["WHATSAPP", "EMAIL"])
                                }
                                title="Send Demand Receipt + Payment Link (WhatsApp & Email)"
                                className="no-btn-anim inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-700 transition hover:bg-rose-600 hover:text-white disabled:opacity-50 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-300"
                              >
                                {isBusy ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <Send className="h-4 w-4" />
                                )}
                              </button>

                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleSendDemandReceipts([stu.studentId], ["WHATSAPP"])}
                                title="Send Pending Fee Demand Receipt + Pay Link on WhatsApp"
                                className="no-btn-anim inline-flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 transition hover:bg-emerald-600 hover:text-white disabled:opacity-50 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300"
                              >
                                {isBusy ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <MessageCircle className="h-4 w-4" />
                                )}
                              </button>

                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleSendDemandReceipts([stu.studentId], ["EMAIL"])}
                                title="Send Pending Fee Demand Receipt + Pay Link on Email"
                                className="no-btn-anim inline-flex h-8 w-8 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 text-blue-700 transition hover:bg-blue-600 hover:text-white disabled:opacity-50 dark:border-blue-500/40 dark:bg-blue-500/15 dark:text-blue-300"
                              >
                                <Mail className="h-4 w-4" />
                              </button>

                              <button
                                type="button"
                                onClick={() => setDemandPreviewStudent(stu)}
                                title="View / Print Pending Fee Demand Receipt PDF"
                                className="no-btn-anim inline-flex h-8 w-8 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-700 transition hover:bg-amber-600 hover:text-white dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300"
                              >
                                <FileText className="h-4 w-4" />
                              </button>

                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleMarkPaidAndAutoSend(stu)}
                                title="Mark Fee PAID in ERP & Auto-Send Admit Card"
                                className="no-btn-anim inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 transition hover:bg-emerald-600 hover:text-white disabled:opacity-50 dark:border-[#2A3B5F] dark:bg-[#0D1628] dark:text-slate-200"
                              >
                                <CheckCircle2 className="h-4 w-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* PRINTABLE PENDING FEE DEMAND RECEIPT PDF MODAL */}
      {demandPreviewStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm print:static print:bg-white print:p-0">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl print:border-none print:shadow-none">
            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3 print:hidden">
              <h3 className="text-sm font-extrabold text-slate-900">
                Pending Fee Demand Receipt (PDF Preview)
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="no-btn-anim inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-blue-700"
                >
                  <Printer className="h-3.5 w-3.5" /> Print / Save PDF
                </button>
                <button
                  type="button"
                  onClick={() => setDemandPreviewStudent(null)}
                  className="no-btn-anim rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="rounded-xl border-2 border-slate-900 p-5 text-slate-900">
              <div className="border-b-2 border-slate-900 pb-3 text-center">
                <h2 className="text-lg font-black uppercase">{schoolName}</h2>
                <p className="mt-0.5 text-xs font-extrabold uppercase tracking-wider text-rose-700">
                  Pending Fee Demand Receipt — {examName}
                </p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="font-bold text-slate-500">Student Name:</span>{" "}
                  <span className="font-extrabold">{demandPreviewStudent.studentName}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-500">Admission No:</span>{" "}
                  <span className="font-extrabold">{demandPreviewStudent.admissionNo}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-500">Class & Section:</span>{" "}
                  <span className="font-extrabold">
                    {demandPreviewStudent.className} - {demandPreviewStudent.sectionName}
                  </span>
                </div>
                <div>
                  <span className="font-bold text-slate-500">Parent Name:</span>{" "}
                  <span className="font-extrabold">{demandPreviewStudent.parentName || "—"}</span>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50/70 p-3.5 text-xs">
                <div className="flex justify-between py-1">
                  <span className="font-semibold text-slate-600">Fee Paid Till Date</span>
                  <span className="font-bold text-slate-900">
                    ₹{demandPreviewStudent.paidAmount.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between border-t border-rose-200 pt-2 text-sm font-black text-rose-700">
                  <span>Pending Balance Due</span>
                  <span>₹{demandPreviewStudent.dueAmount.toLocaleString("en-IN")}</span>
                </div>
              </div>

              <div className="mt-4 rounded-lg bg-slate-100 p-3 text-[11px] text-slate-700">
                <p className="font-bold">Online Payment Link:</p>
                <p className="mt-0.5 break-all font-mono text-[10px] text-blue-700">
                  {demandPreviewStudent.paymentLinkUrl ||
                    `${typeof window !== "undefined" ? window.location.origin : ""}/portal/fees?studentId=${demandPreviewStudent.studentId}&amount=${demandPreviewStudent.dueAmount}`}
                </p>
                <p className="mt-2 font-semibold text-emerald-700">
                  Note: As soon as the fee is paid, your ward&apos;s {docType} will be unlocked and sent automatically via WhatsApp & Email.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
