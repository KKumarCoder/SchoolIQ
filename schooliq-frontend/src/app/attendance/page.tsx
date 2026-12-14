"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Download,
  Loader2,
  Search,
  Users,
} from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

type AttStatus = "PRESENT" | "ABSENT" | "LATE" | "HALF_DAY" | "ON_LEAVE";

interface SectionItem {
  id: string;
  name: string;
  _count?: { students: number };
}

interface ClassItem {
  id: string;
  name: string;
  sections: SectionItem[];
}

interface RosterStudent {
  studentId: string;
  admissionNo: string;
  rollNo: string;
  fullName: string;
  photoUrl: string | null;
  status: AttStatus | null;
  remarks: string;
}

export default function AttendancePage() {
  const { toast } = useToast();
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [selectedSectionId, setSelectedSectionId] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [roster, setRoster] = useState<RosterStudent[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/attendance/classes", { cache: "no-store" });
        const json = await res.json();
        if (res.ok && json?.success && Array.isArray(json.classes)) {
          setClasses(json.classes);
          const firstSec = json.classes.find((c: ClassItem) => c.sections.length > 0)?.sections[0];
          if (firstSec) setSelectedSectionId(firstSec.id);
        }
      } catch {
        toast({ title: "Unable to load classes", variant: "danger" });
      } finally {
        setLoading(false);
      }
    })();
  }, [toast]);

  useEffect(() => {
    if (!selectedSectionId) return;
    setLoading(true);
    fetch(
      `/api/attendance/roster?sectionId=${encodeURIComponent(selectedSectionId)}&date=${encodeURIComponent(date)}`,
      { cache: "no-store" }
    )
      .then((r) => r.json())
      .then((json) => {
        if (json?.success && Array.isArray(json.roster)) {
          setRoster(
            json.roster.map((s: RosterStudent) => ({
              ...s,
              status: s.status || "PRESENT",
            }))
          );
        }
      })
      .catch(() => toast({ title: "Failed to load roster", variant: "danger" }))
      .finally(() => setLoading(false));
  }, [selectedSectionId, date, toast]);

  const filteredRoster = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return roster;
    return roster.filter(
      (s) =>
        s.fullName.toLowerCase().includes(q) ||
        s.admissionNo.toLowerCase().includes(q) ||
        s.rollNo.toLowerCase().includes(q)
    );
  }, [roster, search]);

  const counts = useMemo(() => {
    let present = 0;
    let absent = 0;
    let late = 0;
    for (const s of roster) {
      if (s.status === "PRESENT") present++;
      else if (s.status === "ABSENT") absent++;
      else if (s.status === "LATE") late++;
    }
    return { present, absent, late, total: roster.length };
  }, [roster]);

  const setStudentStatus = (studentId: string, status: AttStatus) => {
    setRoster((prev) =>
      prev.map((s) => (s.studentId === studentId ? { ...s, status } : s))
    );
  };

  const markAllPresent = () => {
    setRoster((prev) => prev.map((s) => ({ ...s, status: "PRESENT" })));
  };

  const handleSave = async () => {
    if (!selectedSectionId || roster.length === 0) return;
    setSaving(true);
    try {
      const res = await fetch("/api/attendance/mark", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sectionId: selectedSectionId,
          date,
          records: roster.map((s) => ({
            studentId: s.studentId,
            status: s.status || "PRESENT",
            remarks: s.remarks || undefined,
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || "Save failed");
      }
      toast({ title: `Saved attendance for ${json.savedCount} students`, variant: "success" });
    } catch (err: unknown) {
      toast({
        title: err instanceof Error ? err.message : "Failed to save attendance",
        variant: "danger",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleExportCsv = () => {
    const rows = [
      ["Roll No", "Admission No", "Student Name", "Date", "Status"],
      ...roster.map((s) => [
        s.rollNo || "-",
        s.admissionNo,
        s.fullName,
        date,
        s.status || "PRESENT",
      ]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `attendance-${date}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout>
      <div className="space-y-4">
        <PageHeader
          title="Attendance Register"
          subtitle="Mark daily class attendance with 1-tap mobile controls."
          actions={
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportCsv}
                leftIcon={<Download className="h-4 w-4" />}
              >
                <span className="hidden sm:inline">Export CSV</span>
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleSave}
                disabled={saving || roster.length === 0}
                leftIcon={
                  saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )
                }
              >
                {saving ? "Saving..." : "Save Attendance"}
              </Button>
            </div>
          }
        />

        {/* Controls Bar */}
        <Card className="p-3 sm:p-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
              <Calendar className="h-4 w-4 text-slate-500 shrink-0" />
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-transparent text-xs font-semibold text-slate-800 focus:outline-none"
              />
            </div>

            <select
              value={selectedSectionId}
              onChange={(e) => setSelectedSectionId(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none"
            >
              {classes.map((cls) =>
                cls.sections.map((sec) => (
                  <option key={sec.id} value={sec.id}>
                    {cls.name} — {sec.name} ({sec._count?.students ?? 0})
                  </option>
                ))
              )}
            </select>

            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
              <Search className="h-4 w-4 text-slate-400 shrink-0" />
              <input
                type="text"
                placeholder="Search name or roll..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-100">
            <div className="flex items-center gap-3 text-xs font-bold">
              <span className="text-emerald-600">Present: {counts.present}</span>
              <span className="text-rose-600">Absent: {counts.absent}</span>
              <span className="text-amber-600">Late: {counts.late}</span>
            </div>
            <button
              type="button"
              onClick={markAllPresent}
              className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
            >
              Mark All Present
            </button>
          </div>
        </Card>

        {/* Student Roster */}
        {loading ? (
          <Card className="p-8 text-center text-xs text-slate-500">
            Loading class roster...
          </Card>
        ) : filteredRoster.length === 0 ? (
          <Card className="p-8 text-center space-y-2">
            <Users className="h-8 w-8 text-slate-300 mx-auto" />
            <p className="text-xs font-semibold text-slate-600">
              No active students found in this section.
            </p>
          </Card>
        ) : (
          <div className="space-y-2">
            {filteredRoster.map((s) => (
              <Card
                key={s.studentId}
                className="p-3 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                    {s.fullName}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Roll: {s.rollNo || "-"} · {s.admissionNo}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {(
                    [
                      { key: "PRESENT", label: "P", active: "bg-emerald-600 text-white border-emerald-600" },
                      { key: "ABSENT", label: "A", active: "bg-rose-600 text-white border-rose-600" },
                      { key: "LATE", label: "L", active: "bg-amber-500 text-white border-amber-500" },
                    ] as const
                  ).map((btn) => {
                    const isSelected = s.status === btn.key;
                    return (
                      <button
                        key={btn.key}
                        type="button"
                        onClick={() => setStudentStatus(s.studentId, btn.key)}
                        className={`h-8 w-8 rounded-full border text-xs font-bold transition-all active:scale-95 cursor-pointer ${
                          isSelected
                            ? btn.active
                            : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        {btn.label}
                      </button>
                    );
                  })}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
