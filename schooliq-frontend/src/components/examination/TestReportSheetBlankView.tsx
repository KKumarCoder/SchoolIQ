"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  Download,
  Lock,
  Plus,
  Printer,
  Save,
  Unlock,
  X,
} from "lucide-react";

type DropdownOption = { value: string; label: string };

const CleanDropdown: React.FC<{
  value: string;
  options: DropdownOption[];
  placeholder?: string;
  onChange: (val: string) => void;
  widthClass?: string;
}> = ({ value, options, placeholder = "Select", onChange, widthClass = "w-40" }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, [open]);

  const activeOpt = options.find((o) => o.value === value);

  return (
    <div className={`relative ${widthClass}`} ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="no-btn-anim flex h-[36px] w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 text-left text-xs font-bold text-slate-800 outline-none transition hover:border-blue-400 focus:border-blue-500 dark:border-[#2A3B5F] dark:bg-[#0D1628] dark:text-slate-100"
      >
        <span className="truncate">{activeOpt?.label || placeholder}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform ${
            open ? "rotate-180 text-blue-600" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 z-50 mt-1.5 min-w-full w-48 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-[#2A3B5F] dark:bg-[#0F172A]">
          <div className="max-h-64 overflow-y-auto p-1.5">
            {options.length === 0 ? (
              <div className="px-3 py-2 text-center text-[11px] text-slate-400">
                No options
              </div>
            ) : (
              options.map((opt) => {
                const active = opt.value === value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={`no-btn-anim flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition ${
                      active
                        ? "bg-blue-50 font-extrabold text-blue-700 dark:bg-blue-500/15 dark:text-blue-200"
                        : "font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                    }`}
                  >
                    <Check
                      className={`h-3.5 w-3.5 shrink-0 ${
                        active ? "text-blue-600 opacity-100" : "opacity-0"
                      }`}
                    />
                    <span className="truncate">{opt.label}</span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
import { getActiveAuthSession } from "@/services/masterAdminStore";
import { useToast } from "@/components/ui/Toast";

type SchoolSection = { id: string; name: string };
type SchoolClass = { id: string; name: string; sections?: SchoolSection[] };
type AcademicSession = { id: string; name: string; isCurrent?: boolean };

type StudentRecord = {
  id: string;
  admissionNo?: string;
  currentRollNumber?: string | number | null;
  rollNo?: string | number | null;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  fatherName?: string;
  currentClass?: string;
  className?: string;
  currentSection?: string;
  sectionName?: string;
  recordType?: string;
};

type SubjectCol = {
  id: string;
  name: string;
  maxMarks: number;
};

type SavedSheet = {
  subjects: SubjectCol[];
  marks: Record<string, Record<string, string>>; // studentId -> subjectId -> "18" | "AB" | ""
  inchargeName: string;
  isLocked?: boolean;
  updatedAt: string;
};

const DEFAULT_EXAMS = [
  "FA-1",
  "FA-2",
  "FA-3",
  "FA-4",
  "SA-1",
  "SA-2",
  "Unit Test 1",
  "Unit Test 2",
  "Half Yearly",
  "Annual Exam",
];

const DEFAULT_SUBJECT_COLS: SubjectCol[] = [
  { id: "sub-eng", name: "ENGLISH", maxMarks: 20 },
  { id: "sub-hin", name: "HINDI", maxMarks: 20 },
  { id: "sub-math", name: "MATHEMATICS", maxMarks: 20 },
];

function getStudentName(s: StudentRecord): string {
  const combined = `${s.firstName || ""} ${s.lastName || ""}`.trim();
  return combined || s.fullName || "Unnamed Student";
}

function getStudentClass(s: StudentRecord): string {
  return (s.currentClass || s.className || "").trim();
}

function getStudentSection(s: StudentRecord): string {
  return (s.currentSection || s.sectionName || "").trim();
}

function getGradeAndGp(pct: number): { grade: string; gp: string } {
  if (pct >= 91) return { grade: "A1", gp: "10" };
  if (pct >= 81) return { grade: "A2", gp: "9" };
  if (pct >= 71) return { grade: "B1", gp: "8" };
  if (pct >= 61) return { grade: "B2", gp: "7" };
  if (pct >= 51) return { grade: "C1", gp: "6" };
  if (pct >= 41) return { grade: "C2", gp: "5" };
  if (pct >= 33) return { grade: "D", gp: "4" };
  return { grade: "E", gp: "0" };
}

function formatTodayDisplay(): string {
  return new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export const TestReportSheetBlankView: React.FC = () => {
  const { success: showSuccess } = useToast();

  // School branding from active tenant session
  const [schoolName, setSchoolName] = useState("Your School");
  const [schoolCode, setSchoolCode] = useState("SCHOOL");
  const [schoolAddress, setSchoolAddress] = useState("");
  const [schoolLogo, setSchoolLogo] = useState<string | null>(null);
  const [sessionLabel, setSessionLabel] = useState("2026-27");
  const [todayLabel, setTodayLabel] = useState("");

  // Real DB data
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [allStudents, setAllStudents] = useState<StudentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Active filters
  const [examList, setExamList] = useState<string[]>(DEFAULT_EXAMS);
  const [selectedExam, setSelectedExam] = useState("FA-1");
  const [addingExam, setAddingExam] = useState(false);
  const [newExamInput, setNewExamInput] = useState("");

  const [selectedClassId, setSelectedClassId] = useState("");
  const [selectedSectionName, setSelectedSectionName] = useState("");

  // Sheet state
  const [subjects, setSubjects] = useState<SubjectCol[]>(DEFAULT_SUBJECT_COLS);
  const [marks, setMarks] = useState<Record<string, Record<string, string>>>({});
  const [inchargeName, setInchargeName] = useState("");
  const [isLocked, setIsLocked] = useState(false);
  const hasHydratedRef = useRef(false);

  // Hydrate school session + real DB classes, sections & students
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setTodayLabel(formatTodayDisplay());
      const s = getActiveAuthSession();
      if (s?.tenant?.name) setSchoolName(s.tenant.name);
      if (s?.tenant?.schoolCode) setSchoolCode(s.tenant.schoolCode);
      const addr = [s?.tenant?.city, s?.tenant?.state].filter(Boolean).join(", ");
      if (addr) setSchoolAddress(addr);
      const logo = (s?.tenant as { branding?: { logoUrl?: string } } | undefined)?.branding?.logoUrl;
      if (logo) setSchoolLogo(logo);
    });

    Promise.all([
      fetch("/api/examinations/context", { credentials: "include" }).then((r) =>
        r.ok ? r.json() : null
      ),
      fetch("/api/school/students", { cache: "no-store", credentials: "include" }).then((r) =>
        r.ok ? r.json() : null
      ),
    ])
      .then(([ctx, stuData]) => {
        const sList: AcademicSession[] = Array.isArray(ctx?.academicSessions)
          ? ctx.academicSessions
          : Array.isArray(ctx?.sessions)
            ? ctx.sessions
            : [];
        const currentSession = sList.find((x) => x.isCurrent) || sList[0];
        if (currentSession?.name) setSessionLabel(currentSession.name);

        const stuRows: StudentRecord[] = Array.isArray(stuData?.students)
          ? stuData.students
          : Array.isArray(stuData?.data)
            ? stuData.data
            : Array.isArray(stuData)
              ? stuData
              : [];
        const regularStudents = stuRows.filter((st) => st.recordType !== "EXAM_CANDIDATE");
        setAllStudents(regularStudents);

        // Merge duplicate class names across sessions AND fall back to classes/sections on loaded students
        const rawClasses: SchoolClass[] = Array.isArray(ctx?.classes) ? ctx.classes : [];
        const mergedMap = new Map<string, SchoolClass>();
        const addClassAndSection = (classId: string, className: string, sectionId: string, sectionName: string) => {
          const cleanName = (className || "").trim();
          const key = cleanName.toLowerCase();
          if (!key) return;
          let existing = mergedMap.get(key);
          if (!existing) {
            existing = { id: classId || cleanName, name: cleanName, sections: [] };
            mergedMap.set(key, existing);
          }
          const cleanSec = (sectionName || "").trim();
          if (cleanSec) {
            const seenSec = new Set(
              (existing.sections || []).map((sec) => (sec.name || "").trim().toUpperCase())
            );
            if (!seenSec.has(cleanSec.toUpperCase())) {
              existing.sections = [
                ...(existing.sections || []),
                { id: sectionId || `${existing.id}-${cleanSec}`, name: cleanSec },
              ];
            }
          }
        };

        for (const c of rawClasses) {
          if (!c.sections || c.sections.length === 0) {
            addClassAndSection(c.id, c.name, "", "");
          } else {
            for (const sec of c.sections) {
              addClassAndSection(c.id, c.name, sec.id, sec.name);
            }
          }
        }
        for (const stu of regularStudents) {
          const clsName = getStudentClass(stu);
          const secName = getStudentSection(stu);
          if (clsName) {
            addClassAndSection(`stu-${clsName.toLowerCase()}`, clsName, `stu-${clsName}-${secName}`.toLowerCase(), secName);
          }
        }
        const cList = Array.from(mergedMap.values()).map((c) => ({
          ...c,
          sections: (c.sections || []).sort((a, b) => a.name.localeCompare(b.name)),
        }));

        setClasses(cList);
        if (cList.length > 0) {
          setSelectedClassId(cList[0].id);
          const secs = cList[0].sections || [];
          setSelectedSectionName(secs.length > 1 ? secs[0].name : secs[0]?.name || "");
        }
      })
      .catch(() => {
        // Leave usable if offline
      })
      .finally(() => setLoading(false));

    return () => cancelAnimationFrame(raf);
  }, []);

  const selectedClass = useMemo(
    () => classes.find((c) => c.id === selectedClassId) || null,
    [classes, selectedClassId]
  );

  const availableSections = useMemo(
    () => selectedClass?.sections || [],
    [selectedClass]
  );

  // Real students belonging to selected Class & Section (sorted alphabetically like screenshot)
  const classStudents = useMemo(() => {
    const clsName = (selectedClass?.name || "").toLowerCase().trim();
    const secName = (selectedSectionName || "").toLowerCase().trim();
    return allStudents
      .filter((s) => {
        if (clsName && getStudentClass(s).toLowerCase() !== clsName) return false;
        if (secName && secName !== "all" && getStudentSection(s).toLowerCase() !== secName) {
          return false;
        }
        return true;
      })
      .sort((a, b) => getStudentName(a).localeCompare(getStudentName(b)));
  }, [allStudents, selectedClass, selectedSectionName]);

  // Tenant + Exam + Class + Section storage key
  const storageKey = useMemo(() => {
    const cls = selectedClass?.name || "";
    const sec = selectedSectionName || "all";
    return `schooliq_result_sheet_${schoolCode}_${selectedExam}_${cls}_${sec}`
      .toLowerCase()
      .replace(/[^a-z0-9_]+/g, "_");
  }, [schoolCode, selectedExam, selectedClass, selectedSectionName]);

  // Load saved sheet whenever exam / class / section changes
  useEffect(() => {
    if (!selectedClass) return;
    hasHydratedRef.current = false;
    const raf = requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem(storageKey);
        if (raw) {
          const saved = JSON.parse(raw) as SavedSheet;
          setSubjects(
            Array.isArray(saved.subjects) && saved.subjects.length > 0
              ? saved.subjects
              : DEFAULT_SUBJECT_COLS
          );
          setMarks(saved.marks || {});
          setInchargeName(saved.inchargeName || "");
          setIsLocked(Boolean(saved.isLocked));
        } else {
          setSubjects(DEFAULT_SUBJECT_COLS);
          setMarks({});
          setInchargeName("");
          setIsLocked(false);
        }
      } catch {
        setSubjects(DEFAULT_SUBJECT_COLS);
        setMarks({});
        setIsLocked(false);
      }
      hasHydratedRef.current = true;
    });
    return () => cancelAnimationFrame(raf);
  }, [storageKey, selectedClass]);

  const persistSheet = (showToast = false, lockOverride?: boolean) => {
    if (!selectedClass) return;
    const nextLocked = lockOverride !== undefined ? lockOverride : isLocked;
    const now = new Date().toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
    const payload: SavedSheet = {
      subjects,
      marks,
      inchargeName,
      isLocked: nextLocked,
      updatedAt: now,
    };
    try {
      localStorage.setItem(storageKey, JSON.stringify(payload));
      if (showToast) {
        showSuccess(
          `Result Sheet ${
            lockOverride === true
              ? "locked"
              : lockOverride === false
                ? "unlocked"
                : "saved"
          } (${selectedExam} • ${selectedClass.name} – ${
            selectedSectionName === "ALL" ? "All Sections" : selectedSectionName
          }).`
        );
      }
    } catch {
      // Ignore storage quota error
    }
  };

  const handleToggleLock = () => {
    if (!selectedClass) return;
    const next = !isLocked;
    setIsLocked(next);
    persistSheet(true, next);
  };

  // Auto-save after user edits
  useEffect(() => {
    if (!selectedClass || !hasHydratedRef.current || isLocked) return;
    const t = setTimeout(() => persistSheet(false), 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subjects, marks, inchargeName]);

  const handleCellChange = (studentId: string, subject: SubjectCol, rawVal: string) => {
    if (isLocked) return;
    const cleaned = rawVal.trim().toUpperCase();
    let finalVal = cleaned;
    if (cleaned === "" || cleaned === "A" || cleaned === "AB") {
      finalVal = cleaned;
    } else if (/^\d+(\.\d*)?$/.test(cleaned)) {
      const n = Number(cleaned);
      finalVal = n > subject.maxMarks ? String(subject.maxMarks) : cleaned;
    } else {
      return;
    }

    setMarks((prev) => ({
      ...prev,
      [studentId]: {
        ...(prev[studentId] || {}),
        [subject.id]: finalVal,
      },
    }));
  };

  const handleAddSubject = () => {
    if (isLocked) return;
    const defaultMax = subjects[0]?.maxMarks || 20;
    setSubjects((prev) => [
      ...prev,
      { id: `sub-${Date.now()}`, name: "NEW SUBJECT", maxMarks: defaultMax },
    ]);
  };

  const handleRemoveSubject = (subId: string) => {
    if (isLocked || subjects.length <= 1) return;
    setSubjects((prev) => prev.filter((s) => s.id !== subId));
  };

  // Live per-student totals & per-subject averages
  const summary = useMemo(() => {
    const subStats = subjects.map((sub) => {
      let obtained = 0;
      let count = 0;
      for (const stu of classStudents) {
        const val = (marks[stu.id]?.[sub.id] || "").trim().toUpperCase();
        if (val !== "" && val !== "AB" && val !== "A") {
          const n = Number(val);
          if (Number.isFinite(n)) {
            obtained += n;
            count += 1;
          }
        }
      }
      const pct = count > 0 && sub.maxMarks > 0 ? (obtained / (count * sub.maxMarks)) * 100 : null;
      return { id: sub.id, pct };
    });

    const validPcts = subStats.filter((x) => x.pct !== null).map((x) => x.pct as number);
    const overallAvg =
      validPcts.length > 0 ? validPcts.reduce((a, b) => a + b, 0) / validPcts.length : null;

    return { subStats, overallAvg };
  }, [subjects, classStudents, marks]);

  const handleExportCsv = () => {
    const header = [
      "SR.NO",
      "ADM. NO.",
      "STUDENT NAME",
      "FATHER'S NAME",
      ...subjects.map((s) => `${s.name} (MM:${s.maxMarks})`),
      "TOTAL",
      "%",
      "GRADE",
      "GP",
    ];
    const rows = classStudents.map((stu, idx) => {
      let obt = 0;
      let max = 0;
      let entered = 0;
      const cells = subjects.map((sub) => {
        const v = (marks[stu.id]?.[sub.id] || "").trim().toUpperCase();
        if (v === "AB") return "AB";
        if (v !== "") {
          const n = Number(v);
          if (Number.isFinite(n)) {
            obt += n;
            max += sub.maxMarks;
            entered += 1;
          }
        }
        return v;
      });
      const pct = entered > 0 && max > 0 ? (obt / max) * 100 : null;
      const gg = pct !== null ? getGradeAndGp(pct) : { grade: "—", gp: "—" };
      return [
        idx + 1,
        stu.admissionNo || "",
        getStudentName(stu),
        stu.fatherName || "",
        ...cells,
        entered > 0 ? `${obt}/${max}` : "—",
        pct !== null ? `${pct.toFixed(1)}%` : "—",
        gg.grade,
        gg.gp,
      ]
        .map((c) => `"${String(c).replace(/"/g, '""')}"`)
        .join(",");
    });

    const csv = [header.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${storageKey}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showSuccess("CSV exported.");
  };

  return (
    <div className="space-y-4 pb-8">
      <style jsx global>{`
        @media print {
          @page {
            size: A4 landscape;
            margin: 6mm;
          }
          body * {
            visibility: hidden;
          }
          .result-sheet-print,
          .result-sheet-print * {
            visibility: visible;
          }
          .result-sheet-print {
            position: absolute;
            inset: 0;
            width: 100%;
            background: white !important;
            border: none !important;
            box-shadow: none !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>

      {/* Top Controls Toolbar */}
      <div className="flex flex-wrap items-end justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#243456] dark:bg-[#111B30] print:hidden">
        <div className="flex flex-wrap items-end gap-3">
          {/* Exam Selector + Add */}
          <div>
            <div className="mb-1 flex h-5 items-center justify-between gap-2">
              <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                Exam
              </label>
              <button
                type="button"
                onClick={() => setAddingExam((v) => !v)}
                title="Add custom exam"
                className="no-btn-anim inline-flex h-4 w-4 items-center justify-center rounded bg-blue-600 text-white hover:bg-blue-700"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
            {addingExam ? (
              <div className="flex items-center gap-1">
                <input
                  value={newExamInput}
                  onChange={(e) => setNewExamInput(e.target.value)}
                  placeholder="e.g. Pre-Board"
                  className="h-[36px] w-32 rounded-xl border border-blue-400 bg-white px-2.5 text-xs font-bold outline-none dark:bg-[#0D1628]"
                />
                <button
                  type="button"
                  onClick={() => {
                    const clean = newExamInput.trim();
                    if (!clean) return;
                    if (!examList.includes(clean)) setExamList((p) => [...p, clean]);
                    setSelectedExam(clean);
                    setNewExamInput("");
                    setAddingExam(false);
                  }}
                  className="no-btn-anim h-[36px] rounded-xl bg-blue-600 px-2.5 text-[11px] font-bold text-white"
                >
                  Add
                </button>
              </div>
            ) : (
              <CleanDropdown
                value={selectedExam}
                widthClass="w-36"
                options={examList.map((ex) => ({ value: ex, label: ex }))}
                onChange={setSelectedExam}
              />
            )}
          </div>

          {/* Class */}
          <div>
            <div className="mb-1 flex h-5 items-center">
              <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                Class
              </label>
            </div>
            <CleanDropdown
              value={selectedClassId}
              widthClass="w-40"
              placeholder="Loading..."
              options={classes.map((c) => ({ value: c.id, label: c.name }))}
              onChange={(id) => {
                setSelectedClassId(id);
                const found = classes.find((c) => c.id === id);
                const secs = found?.sections || [];
                setSelectedSectionName(secs[0]?.name || "");
              }}
            />
          </div>

          {/* Section */}
          <div>
            <div className="mb-1 flex h-5 items-center">
              <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                Section
              </label>
            </div>
            <CleanDropdown
              value={selectedSectionName}
              widthClass="w-44"
              placeholder="All"
              options={
                availableSections.length === 0
                  ? [{ value: "", label: "All" }]
                  : [
                      ...(availableSections.length > 1
                        ? [
                            {
                              value: "ALL",
                              label: `${availableSections.length === 2 ? "Both" : "All"} (${availableSections
                                .map((s) => s.name)
                                .join(", ")})`,
                            },
                          ]
                        : []),
                      ...availableSections.map((sec) => ({
                        value: sec.name,
                        label: sec.name,
                      })),
                    ]
              }
              onChange={setSelectedSectionName}
            />
          </div>

          {/* Add Subject Column */}
          <button
            type="button"
            onClick={handleAddSubject}
            disabled={isLocked}
            className="no-btn-anim inline-flex h-[36px] items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 text-xs font-bold text-blue-700 hover:bg-blue-600 hover:text-white transition disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" /> Add Subject
          </button>
        </div>

        {/* Right Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="no-btn-anim inline-flex h-[36px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-[#2A3B5F] dark:bg-[#0D1628] dark:text-slate-200"
          >
            <Download className="h-3.5 w-3.5" /> CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="no-btn-anim inline-flex h-[36px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-[#2A3B5F] dark:bg-[#0D1628] dark:text-slate-200"
          >
            <Printer className="h-3.5 w-3.5" /> Print
          </button>
          <button
            type="button"
            onClick={handleToggleLock}
            title={isLocked ? "Unlock report to edit" : "Lock report to prevent editing"}
            className={`no-btn-anim inline-flex h-[36px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold transition ${
              isLocked
                ? "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-200"
                : "border-slate-200 bg-white text-slate-700 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700 dark:border-[#2A3B5F] dark:bg-[#0D1628] dark:text-slate-200"
            }`}
          >
            {isLocked ? (
              <>
                <Unlock className="h-3.5 w-3.5" /> Unlock
              </>
            ) : (
              <>
                <Lock className="h-3.5 w-3.5" /> Lock
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => persistSheet(true)}
            disabled={isLocked}
            className="no-btn-anim inline-flex h-[36px] items-center gap-1.5 rounded-xl bg-blue-600 px-4 text-xs font-bold text-white shadow-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" /> Save Record
          </button>
        </div>
      </div>

      {/* OFFICIAL RESULT SHEET (Exact Match to Screenshot Design) */}
      <div className="result-sheet-print overflow-hidden rounded-2xl border-2 border-slate-900 bg-white p-4 text-slate-900 shadow-sm sm:p-6">
        {/* School Header */}
        <div className="flex items-center justify-between gap-4 border-b-2 border-slate-900 pb-3">
          <div className="shrink-0">
            {schoolLogo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={schoolLogo}
                alt={schoolName}
                className="h-14 w-14 object-contain"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-slate-300 bg-slate-100 text-sm font-extrabold text-slate-800">
                {schoolName.slice(0, 2).toUpperCase()}
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1 text-center">
            <h1 className="text-lg font-extrabold uppercase tracking-wide text-slate-950 sm:text-xl">
              {schoolName}
              {schoolAddress ? `, ${schoolAddress}` : ""}
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] font-semibold text-slate-800">
              <span>
                <strong className="font-extrabold">EXAM:</strong> {selectedExam}
              </span>
              <span>
                <strong className="font-extrabold">RESULT SHEET FOR CLASS:</strong>{" "}
                {selectedClass?.name || "—"}
              </span>
              <span>
                <strong className="font-extrabold">SECTION:</strong>{" "}
                {selectedSectionName === "ALL"
                  ? availableSections.map((s) => s.name).join(", ")
                  : selectedSectionName || "—"}
              </span>
              <span>
                <strong className="font-extrabold">SESSION:</strong> {sessionLabel}
              </span>
              <span>
                <strong className="font-extrabold">DAY &amp; DATE:</strong> {todayLabel}
              </span>
              <span className="inline-flex items-center gap-1">
                <strong className="font-extrabold">CLASS INCHARGE:</strong>
                <input
                  value={inchargeName}
                  disabled={isLocked}
                  onChange={(e) => setInchargeName(e.target.value)}
                  placeholder="Enter name"
                  className="w-32 border-b border-dashed border-slate-500 bg-transparent px-1 text-[11px] font-bold text-slate-900 outline-none placeholder:font-medium placeholder:text-slate-400 focus:border-blue-600 disabled:cursor-not-allowed disabled:opacity-80"
                />
              </span>
              {isLocked && (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-amber-800 print:hidden">
                  <Lock className="h-2.5 w-2.5" /> Locked
                </span>
              )}
            </div>
          </div>

          <div className="w-14 shrink-0" />
        </div>

        {/* Spreadsheet Table */}
        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse border border-slate-900 text-[11.5px]">
            <thead>
              <tr className="bg-white text-[10.5px] font-extrabold uppercase text-slate-950">
                <th className="w-12 border border-slate-900 px-1.5 py-2 text-center">
                  SR.NO
                </th>
                <th className="w-20 border border-slate-900 px-2 py-2 text-center">
                  ADM. NO.
                </th>
                <th className="min-w-[180px] border border-slate-900 px-2.5 py-2 text-center">
                  STUDENT NAME
                </th>
                <th className="min-w-[180px] border border-slate-900 px-2.5 py-2 text-center">
                  FATHER&apos;S NAME
                </th>

                {subjects.map((sub) => (
                  <th
                    key={sub.id}
                    className="group relative min-w-[100px] border border-slate-900 px-1.5 py-1.5 text-center align-middle"
                  >
                    <div className="flex flex-col items-center gap-1">
                      <div className="flex w-full items-center justify-center gap-0.5">
                        <input
                          value={sub.name}
                          disabled={isLocked}
                          onChange={(e) =>
                            setSubjects((prev) =>
                              prev.map((x) =>
                                x.id === sub.id ? { ...x, name: e.target.value.toUpperCase() } : x
                              )
                            )
                          }
                          aria-label="Subject name"
                          className="w-full bg-transparent text-center text-[10.5px] font-extrabold uppercase text-slate-950 outline-none focus:rounded focus:bg-blue-50 disabled:cursor-not-allowed"
                        />
                        {!isLocked && subjects.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveSubject(sub.id)}
                            title="Remove subject column"
                            className="no-btn-anim hidden shrink-0 rounded p-0.5 text-rose-500 hover:bg-rose-50 group-hover:inline-flex print:hidden"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                      <div className="flex items-center justify-center gap-1 text-[9.5px] font-bold text-slate-700">
                        <span>MM:</span>
                        <input
                          type="number"
                          min={1}
                          max={500}
                          disabled={isLocked}
                          value={sub.maxMarks}
                          onChange={(e) => {
                            const mm = Math.max(1, Number(e.target.value) || 20);
                            setSubjects((prev) =>
                              prev.map((x) => (x.id === sub.id ? { ...x, maxMarks: mm } : x))
                            );
                          }}
                          className="w-11 rounded border border-slate-400 bg-white px-1 py-0.5 text-center text-[10px] font-extrabold text-slate-900 outline-none focus:border-blue-600 disabled:cursor-not-allowed disabled:bg-slate-100"
                        />
                      </div>
                    </div>
                  </th>
                ))}

                <th className="w-16 border border-slate-900 px-1.5 py-2 text-center">
                  TOTAL
                </th>
                <th className="w-14 border border-slate-900 px-1.5 py-2 text-center">
                  %
                </th>
                <th className="w-14 border border-slate-900 px-1.5 py-2 text-center">
                  GRADE
                </th>
                <th className="w-12 border border-slate-900 px-1.5 py-2 text-center">
                  GP
                </th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={8 + subjects.length}
                    className="border border-slate-900 py-10 text-center text-xs font-semibold text-slate-500"
                  >
                    Loading students...
                  </td>
                </tr>
              ) : classStudents.length === 0 ? (
                <tr>
                  <td
                    colSpan={8 + subjects.length}
                    className="border border-slate-900 py-10 text-center text-xs font-semibold text-slate-500"
                  >
                    No students found for selected Class &amp; Section.
                  </td>
                </tr>
              ) : (
                classStudents.map((stu, rIdx) => {
                  let totalObt = 0;
                  let totalMax = 0;
                  let enteredCount = 0;

                  subjects.forEach((sub) => {
                    const v = (marks[stu.id]?.[sub.id] || "").trim().toUpperCase();
                    if (v !== "" && v !== "AB" && v !== "A") {
                      const n = Number(v);
                      if (Number.isFinite(n)) {
                        totalObt += n;
                        totalMax += sub.maxMarks;
                        enteredCount += 1;
                      }
                    }
                  });

                  const pct = enteredCount > 0 && totalMax > 0 ? (totalObt / totalMax) * 100 : null;
                  const gg = pct !== null ? getGradeAndGp(pct) : { grade: "—", gp: "—" };

                  return (
                    <tr key={stu.id} className="hover:bg-slate-50/70">
                      <td className="border border-slate-900 px-1.5 py-1.5 text-center font-bold">
                        {rIdx + 1}
                      </td>
                      <td className="border border-slate-900 px-2 py-1.5 text-center font-bold">
                        {stu.admissionNo || "—"}
                      </td>
                      <td className="border border-slate-900 px-2.5 py-1.5 font-semibold text-slate-950">
                        {getStudentName(stu)}
                      </td>
                      <td className="border border-slate-900 px-2.5 py-1.5 font-medium text-slate-800">
                        {stu.fatherName || "—"}
                      </td>

                      {subjects.map((sub) => {
                        const cellVal = marks[stu.id]?.[sub.id] || "";
                        const isAbsent = cellVal.toUpperCase() === "AB";
                        return (
                          <td
                            key={sub.id}
                            className={`border border-slate-900 p-0 text-center ${
                              isAbsent ? "bg-rose-100" : "bg-[#FEF9C3]"
                            }`}
                          >
                            <input
                              value={cellVal}
                              disabled={isLocked}
                              onChange={(e) => handleCellChange(stu.id, sub, e.target.value)}
                              placeholder="—"
                              title={isLocked ? "Report is locked" : "Enter marks or AB for Absent"}
                              className={`h-8 w-full bg-transparent px-1 text-center text-[11.5px] font-bold outline-none focus:bg-white focus:ring-2 focus:ring-inset focus:ring-blue-500 disabled:cursor-not-allowed ${
                                isAbsent ? "text-rose-700" : "text-slate-950"
                              }`}
                            />
                          </td>
                        );
                      })}

                      <td className="border border-slate-900 px-1.5 py-1.5 text-center font-extrabold">
                        {enteredCount > 0 ? totalObt : "—"}
                      </td>
                      <td className="border border-slate-900 px-1.5 py-1.5 text-center font-bold">
                        {pct !== null ? `${pct.toFixed(1)}%` : "—"}
                      </td>
                      <td className="border border-slate-900 px-1.5 py-1.5 text-center font-extrabold">
                        {gg.grade}
                      </td>
                      <td className="border border-slate-900 px-1.5 py-1.5 text-center font-bold">
                        {gg.gp}
                      </td>
                    </tr>
                  );
                })
              )}

              {/* SUBJECT RESULT % Row */}
              <tr className="bg-slate-50 font-extrabold text-slate-950">
                <td
                  colSpan={4}
                  className="border border-slate-900 px-2.5 py-2 text-left text-[10.5px] uppercase"
                >
                  SUBJECT RESULT %
                </td>
                {summary.subStats.map((st) => (
                  <td key={st.id} className="border border-slate-900 px-1.5 py-2 text-center">
                    {st.pct !== null ? `${st.pct.toFixed(1)}%` : "—"}
                  </td>
                ))}
                <td
                  colSpan={4}
                  className="border border-slate-900 px-2 py-2 text-center text-[10.5px]"
                >
                  AVG: {summary.overallAvg !== null ? `${summary.overallAvg.toFixed(1)}%` : "—"}
                </td>
              </tr>

              {/* Signature Footer Row */}
              <tr className="bg-white">
                <td
                  colSpan={4}
                  className="h-14 border border-slate-900 px-2.5 pb-1.5 align-bottom text-left text-[10px] font-extrabold uppercase text-slate-900"
                >
                  SUBJECT TEACHER SIGN
                </td>
                {subjects.map((sub) => (
                  <td
                    key={sub.id}
                    className="h-14 border border-slate-900 px-1.5 pb-1.5 align-bottom text-center"
                  />
                ))}
                <td
                  colSpan={4}
                  className="h-14 border border-slate-900 px-2 pb-1.5 align-bottom text-center text-[10px] font-extrabold uppercase text-slate-900"
                >
                  CLASS INCHARGE / PRINCIPAL
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
