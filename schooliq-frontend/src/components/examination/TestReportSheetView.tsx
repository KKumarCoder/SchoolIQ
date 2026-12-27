"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Bold,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Italic,
  List,
  Lock,
  Plus,
  Printer,
  Save,
  Trash2,
  Underline,
  Upload,
  User,
  X,
} from "lucide-react";
import { getActiveAuthSession } from "@/services/masterAdminStore";
import { useToast } from "@/components/ui/Toast";
import { DynamicDatePicker, DynamicTimeRangePicker } from "./DateTimePickers";

type SchoolSection = { id: string; name: string };
type SchoolClass = { id: string; name: string; sections?: SchoolSection[] };
type SchoolSubject = { id: string; name: string };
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
  motherName?: string;
  currentClass?: string;
  className?: string;
  currentSection?: string;
  sectionName?: string;
  photoUrl?: string | null;
  recordType?: string;
};

type ScheduleShift = "SINGLE" | "SHIFT_1" | "SHIFT_2";

type ScheduleRow = {
  id: string;
  subject: string;
  date: string;
  timing: string;
  shift?: ScheduleShift;
};

function getDayName(dateStr: string): string {
  if (!dateStr) return "";
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", { weekday: "short" });
}

type TemplateId = "classic-navy" | "royal-emerald" | "modern-crimson" | "minimal-slate";

type TemplateDef = {
  id: TemplateId;
  name: string;
  headerBg: string;
  accentBg: string;
  titleBarBg: string;
  border: string;
  textAccent: string;
  swatch: string;
};

const TEMPLATES: TemplateDef[] = [
  {
    id: "classic-navy",
    name: "Classic Navy",
    headerBg: "bg-[#0B1E47]",
    accentBg: "bg-[#16364D]",
    titleBarBg: "bg-[#DCEAF5]",
    border: "border-[#0B1E47]",
    textAccent: "text-[#0B1E47]",
    swatch: "from-[#0B1E47] to-[#1E40AF]",
  },
  {
    id: "royal-emerald",
    name: "Royal Emerald",
    headerBg: "bg-[#064E3B]",
    accentBg: "bg-[#065F46]",
    titleBarBg: "bg-[#D1FAE5]",
    border: "border-[#065F46]",
    textAccent: "text-[#065F46]",
    swatch: "from-[#064E3B] to-[#059669]",
  },
  {
    id: "modern-crimson",
    name: "Modern Crimson",
    headerBg: "bg-[#7F1D1D]",
    accentBg: "bg-[#991B1B]",
    titleBarBg: "bg-[#FEE2E2]",
    border: "border-[#7F1D1D]",
    textAccent: "text-[#7F1D1D]",
    swatch: "from-[#7F1D1D] to-[#DC2626]",
  },
  {
    id: "minimal-slate",
    name: "Minimal Slate",
    headerBg: "bg-[#1E293B]",
    accentBg: "bg-[#334155]",
    titleBarBg: "bg-[#E2E8F0]",
    border: "border-[#334155]",
    textAccent: "text-[#1E293B]",
    swatch: "from-[#1E293B] to-[#475569]",
  },
];

type SavedStudioState = {
  className?: string;
  sectionName?: string;
  docType: "Admit Card" | "Date Sheet" | "Roll Number Slip";
  examName: string;
  templateId: TemplateId;
  rows: ScheduleRow[];
  instructions: string;
  showInstructions: boolean;
  showTiming: boolean;
  showPhoto: boolean;
  showFatherName: boolean;
  teacherSig: string | null;
  principalSig: string | null;
  status: "DRAFT" | "FINAL";
  updatedAt: string;
};

function formatDateSlash(dateStr: string): string {
  if (!dateStr) return "—";
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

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

function getStudentRoll(s: StudentRecord): string {
  const r = s.currentRollNumber ?? s.rollNo;
  return r === null || r === undefined || String(r).trim() === "" ? "—" : String(r);
}

export const TestReportSheetView: React.FC = () => {
  const { success: showSuccess } = useToast();

  // School branding from active session
  const [schoolName, setSchoolName] = useState("Your School");
  const [schoolCode, setSchoolCode] = useState("SCHOOL");
  const [schoolAddress, setSchoolAddress] = useState("");
  const [schoolLogo, setSchoolLogo] = useState<string | null>(null);
  const [sessionLabel, setSessionLabel] = useState("2026 - 27");

  // Real DB data
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [subjects, setSubjects] = useState<SchoolSubject[]>([]);
  const [allStudents, setAllStudents] = useState<StudentRecord[]>([]);

  const [selectedClassId, setSelectedClassId] = useState("");
  const [selectedSectionName, setSelectedSectionName] = useState("");
  const [docType, setDocType] = useState<"Admit Card" | "Date Sheet" | "Roll Number Slip">("Admit Card");
  const [examName, setExamName] = useState("Annual Examination");
  const [templateId, setTemplateId] = useState<TemplateId>("classic-navy");

  // Studio editor state
  const [rows, setRows] = useState<ScheduleRow[]>([
    { id: "r-1", subject: "English", date: "2027-03-02", timing: "09:00 AM – 12:00 PM" },
    { id: "r-2", subject: "Mathematics", date: "2027-03-04", timing: "09:00 AM – 12:00 PM" },
    { id: "r-3", subject: "Science", date: "2027-03-06", timing: "09:00 AM – 12:00 PM" },
  ]);
  const [instructions, setInstructions] = useState(
    "Students must bring their admit card and stationery. Reach the examination hall 15 minutes before reporting time."
  );
  const [instructionsHtml, setInstructionsHtml] = useState(
    "Students must bring their admit card and stationery. Reach the examination hall 15 minutes before reporting time."
  );
  const [instColor, setInstColor] = useState("#DC2626");
  const editorRef = useRef<HTMLDivElement | null>(null);

  const applyRichFormat = (command: string, value?: string) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    document.execCommand(command, false, value);
    setInstructionsHtml(el.innerHTML);
    setInstructions(el.innerText);
  };
  const [showInstructions, setShowInstructions] = useState(true);
  const [showTiming, setShowTiming] = useState(true);
  const [showPhoto, setShowPhoto] = useState(true);
  const [showFatherName, setShowFatherName] = useState(true);
  const [teacherSig, setTeacherSig] = useState<string | null>(null);
  const [principalSig, setPrincipalSig] = useState<string | null>(null);
  const [docStatus, setDocStatus] = useState<"DRAFT" | "FINAL">("DRAFT");
  const [studentIndex, setStudentIndex] = useState(0);
  const [scheduleSlideIndex, setScheduleSlideIndex] = useState(0);

  const teacherFileRef = useRef<HTMLInputElement | null>(null);
  const principalFileRef = useRef<HTMLInputElement | null>(null);

  // Hydrate school branding + real DB classes, sections, subjects & students
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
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
        const regularStudents = stuRows.filter((s) => s.recordType !== "EXAM_CANDIDATE");
        setAllStudents(regularStudents);

        const rawClasses: SchoolClass[] = Array.isArray(ctx?.classes) ? ctx.classes : [];
        // Merge duplicate class names across academic sessions AND fall back to classes/sections on loaded students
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
              (existing.sections || []).map((s) => (s.name || "").trim().toUpperCase())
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
          const params = new URLSearchParams(window.location.search);
          const qClass = (params.get("class") || "").trim().toLowerCase();
          const qSec = (params.get("section") || "").trim();
          const shouldPrint = params.get("print") === "1";

          const matched = qClass
            ? cList.find((c) => c.name.trim().toLowerCase() === qClass)
            : undefined;
          const initialClass = matched || cList[0];
          setSelectedClassId(initialClass.id);

          const secs = initialClass.sections || [];
          if (qSec.toLowerCase().startsWith("both") || qSec.toLowerCase().startsWith("all")) {
            setSelectedSectionName(secs.length > 1 ? "ALL" : secs[0]?.name || "");
          } else if (qSec && secs.some((s) => s.name.toLowerCase() === qSec.toLowerCase())) {
            const exact = secs.find((s) => s.name.toLowerCase() === qSec.toLowerCase());
            setSelectedSectionName(exact?.name || "");
          } else {
            setSelectedSectionName(secs.length > 1 ? "ALL" : secs[0]?.name || "");
          }

          if (shouldPrint) {
            setTimeout(() => window.print(), 700);
          }
        }

        const subList: SchoolSubject[] = Array.isArray(ctx?.subjects) ? ctx.subjects : [];
        setSubjects(subList);
      })
      .catch(() => {
        // Leave usable if offline
      })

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

  const activeTemplate = useMemo(
    () => TEMPLATES.find((t) => t.id === templateId) || TEMPLATES[0],
    [templateId]
  );

  // Real students belonging to selected Class & Section
  const classStudents = useMemo(() => {
    const clsName = (selectedClass?.name || "").toLowerCase().trim();
    const secName = (selectedSectionName || "").toLowerCase().trim();
    return allStudents
      .filter((s) => {
        if (clsName && getStudentClass(s).toLowerCase() !== clsName) return false;
        if (secName && secName !== "all" && getStudentSection(s).toLowerCase() !== secName) return false;
        return true;
      })
      .sort((a, b) => {
        const ra = Number(getStudentRoll(a));
        const rb = Number(getStudentRoll(b));
        if (Number.isFinite(ra) && Number.isFinite(rb)) return ra - rb;
        return getStudentName(a).localeCompare(getStudentName(b));
      });
  }, [allStudents, selectedClass, selectedSectionName]);

  const currentStudent = classStudents[Math.min(studentIndex, Math.max(0, classStudents.length - 1))] || null;

  // Storage key per tenant + class + section
  const storageKey = useMemo(() => {
    const cls = selectedClass?.name || "cls";
    const sec = selectedSectionName || "sec";
    return `schooliq_admit_studio_${schoolCode}_${cls}_${sec}`
      .toLowerCase()
      .replace(/[^a-z0-9_]+/g, "_");
  }, [schoolCode, selectedClass, selectedSectionName]);

  // Load saved draft/final when switching class/section
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem(storageKey);
        if (raw) {
          const saved = JSON.parse(raw) as SavedStudioState;
          if (saved.docType) setDocType(saved.docType);
          if (saved.examName) setExamName(saved.examName);
          if (saved.templateId) setTemplateId(saved.templateId);
          if (Array.isArray(saved.rows) && saved.rows.length > 0) setRows(saved.rows);
          if (typeof saved.instructions === "string") setInstructions(saved.instructions);
          if (typeof saved.showInstructions === "boolean") setShowInstructions(saved.showInstructions);
          if (typeof saved.showTiming === "boolean") setShowTiming(saved.showTiming);
          if (typeof saved.showPhoto === "boolean") setShowPhoto(saved.showPhoto);
          if (typeof saved.showFatherName === "boolean") setShowFatherName(saved.showFatherName);
          setTeacherSig(saved.teacherSig ?? null);
          setPrincipalSig(saved.principalSig ?? null);
          setDocStatus(saved.status || "DRAFT");
        } else {
          setDocStatus("DRAFT");
        }
      } catch {
        // Ignore parse error
      }
      setStudentIndex(0);
    });
    return () => cancelAnimationFrame(raf);
  }, [storageKey]);

  const persistState = (statusOverride?: "DRAFT" | "FINAL") => {
    if (!selectedClass) return;
    const now = new Date().toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    const payload: SavedStudioState = {
      className: selectedClass?.name || "",
      sectionName:
        selectedSectionName === "ALL"
          ? `Both (${availableSections.map((s) => s.name).join(", ")})`
          : selectedSectionName || "All",
      docType,
      examName,
      templateId,
      rows,
      instructions,
      showInstructions,
      showTiming,
      showPhoto,
      showFatherName,
      teacherSig,
      principalSig,
      status: statusOverride || docStatus,
      updatedAt: now,
    };
    try {
      localStorage.setItem(storageKey, JSON.stringify(payload));
    } catch {
      // Ignore quota error
    }
  };

  // Auto-save runs ONLY when user has explicitly made edits (never on initial default load)
  const hasHydratedRef = useRef(false);
  useEffect(() => {
    if (!selectedClass) return;
    if (!hasHydratedRef.current) {
      hasHydratedRef.current = true;
      return;
    }
    const t = setTimeout(() => {
      persistState();
    }, 900);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    docType,
    examName,
    templateId,
    rows,
    instructions,
    showInstructions,
    showTiming,
    showPhoto,
    showFatherName,
    teacherSig,
    principalSig,
  ]);

  const handleUploadSig = (file: File | undefined, target: "teacher" | "principal") => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : null;
      if (target === "teacher") setTeacherSig(result);
      else setPrincipalSig(result);
      showSuccess(`${target === "teacher" ? "Class Teacher" : "Principal"} signature uploaded.`);
    };
    reader.readAsDataURL(file);
  };

  // Group rows by date (sorted chronologically, then Shift 1 -> Shift 2) for clean rowSpan Date Sheet
  const groupedSchedule = useMemo(() => {
    const shiftOrder = (s?: ScheduleShift) =>
      s === "SHIFT_1" ? 1 : s === "SHIFT_2" ? 2 : 0;
    const sorted = [...rows].sort((a, b) => {
      const cmp = (a.date || "").localeCompare(b.date || "");
      if (cmp !== 0) return cmp;
      return shiftOrder(a.shift) - shiftOrder(b.shift);
    });
    const groups: Array<{ date: string; items: ScheduleRow[] }> = [];
    for (const row of sorted) {
      const last = groups[groups.length - 1];
      if (last && last.date === row.date) {
        last.items.push(row);
      } else {
        groups.push({ date: row.date, items: [row] });
      }
    }
    return groups;
  }, [rows]);

  const handleAddRow = () => {
    const nextSubject = subjects[rows.length % Math.max(1, subjects.length)]?.name || "New Subject";
    const lastDateStr = groupedSchedule[groupedSchedule.length - 1]?.date || "2027-03-02";
    const nextDateObj = new Date(`${lastDateStr}T00:00:00`);
    if (!Number.isNaN(nextDateObj.getTime())) {
      nextDateObj.setDate(nextDateObj.getDate() + 1);
    }
    const nextDate = Number.isNaN(nextDateObj.getTime())
      ? lastDateStr
      : `${nextDateObj.getFullYear()}-${String(nextDateObj.getMonth() + 1).padStart(2, "0")}-${String(nextDateObj.getDate()).padStart(2, "0")}`;
    setRows((prev) => [
      ...prev,
      {
        id: `r-${Date.now()}`,
        subject: nextSubject,
        date: nextDate,
        timing: "09:00 AM – 12:00 PM",
        shift: "SINGLE",
      },
    ]);
    // Auto-slide to the newly added subject card (previous cards slide to the left)
    setScheduleSlideIndex(groupedSchedule.length);
  };

  const handleAddSameDayRow = (source: ScheduleRow) => {
    const nextSubject = subjects[rows.length % Math.max(1, subjects.length)]?.name || "New Subject";
    setRows((prev) => {
      const updated = prev.map((x) =>
        x.id === source.id && (!x.shift || x.shift === "SINGLE")
          ? { ...x, shift: "SHIFT_1" as ScheduleShift, timing: x.timing === "09:00 AM – 12:00 PM" ? "09:00 AM – 11:00 AM" : x.timing }
          : x
      );
      const clone: ScheduleRow = {
        id: `r-${Date.now()}`,
        subject: nextSubject,
        date: source.date,
        timing: "12:00 PM – 02:00 PM",
        shift: "SHIFT_2",
      };
      const idx = updated.findIndex((x) => x.id === source.id);
      if (idx === -1) return [...updated, clone];
      return [...updated.slice(0, idx + 1), clone, ...updated.slice(idx + 1)];
    });
  };

  // Reusable compact 3-up A4 Admit Card renderer (198mm × 92mm — 3 fit cleanly on 1 A4 Portrait sheet)
  const renderAdmitCard = (stu: StudentRecord | null, isPrint = false) => {
    const stuName = stu ? getStudentName(stu) : "Sample Student";
    const stuSec =
      selectedSectionName === "ALL"
        ? (stu && getStudentSection(stu)) ||
          availableSections.map((s) => s.name).join(", ") ||
          "All"
        : selectedSectionName || "—";

    return (
      <div
        className={`flex flex-col justify-between overflow-hidden rounded-xl border-[1.5px] ${activeTemplate.border} bg-white text-slate-900 ${
          isPrint ? "h-[91mm] w-full shadow-none" : "shadow-lg"
        }`}
      >
        {/* Compact Header Banner */}
        <div
          className={`${activeTemplate.headerBg} flex items-center justify-between gap-2 px-3.5 py-2 text-white`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {schoolLogo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={schoolLogo}
                alt={schoolName}
                className="h-9 w-9 shrink-0 rounded-lg bg-white object-contain p-0.5 shadow"
              />
            ) : (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15 text-xs font-extrabold">
                {schoolName.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="min-w-0 leading-tight">
              <h3 className="truncate text-[13px] font-extrabold uppercase tracking-wide">
                {schoolName}
              </h3>
              <p className="truncate text-[8.5px] font-medium text-white/80">
                {[schoolAddress, `Session ${sessionLabel}`].filter(Boolean).join(" • ")}
              </p>
            </div>
          </div>
          <div className="shrink-0 rounded-md border border-white/30 bg-white/15 px-2.5 py-1 text-right leading-tight">
            <p className="text-[8.5px] font-extrabold uppercase tracking-wider">{docType}</p>
            <p className="text-[7.5px] font-semibold text-white/90 truncate max-w-[140px]">
              {examName}
            </p>
          </div>
        </div>

        {/* Side-by-Side Body: Student Details (Left) + Date Sheet (Right) */}
        <div className="grid flex-1 grid-cols-12 gap-2.5 px-3 py-2">
          {/* Student Details + Photo */}
          <div className="col-span-5 flex flex-col justify-center rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-2">
            <div className="flex items-center gap-2">
              <div className="min-w-0 flex-1 space-y-1 text-[9.5px] leading-tight">
                <div className="flex gap-1">
                  <span className="w-[58px] shrink-0 font-bold text-slate-500">Name</span>
                  <span className="truncate font-extrabold text-slate-900">: {stuName}</span>
                </div>
                {showFatherName && (
                  <div className="flex gap-1">
                    <span className="w-[58px] shrink-0 font-bold text-slate-500">Father</span>
                    <span className="truncate font-bold text-slate-800">
                      : {stu?.fatherName || "—"}
                    </span>
                  </div>
                )}
                <div className="flex gap-1">
                  <span className="w-[58px] shrink-0 font-bold text-slate-500">Class / Sec</span>
                  <span className="truncate font-bold text-slate-800">
                    : {selectedClass?.name || "—"} – {stuSec}
                  </span>
                </div>
                <div className="flex gap-1">
                  <span className="w-[58px] shrink-0 font-bold text-slate-500">Adm. No</span>
                  <span className="truncate font-mono font-bold text-slate-800">
                    : {stu?.admissionNo || "—"}
                  </span>
                </div>
                <div className="flex gap-1">
                  <span className="w-[58px] shrink-0 font-bold text-slate-500">Roll No</span>
                  <span className="font-extrabold text-slate-900">
                    : {stu ? getStudentRoll(stu) : "—"}
                  </span>
                </div>
              </div>

              {showPhoto && (
                <div className="flex h-[68px] w-[54px] shrink-0 items-center justify-center overflow-hidden rounded border border-slate-300 bg-white">
                  {stu?.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={stu.photoUrl}
                      alt={stuName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User className="h-7 w-7 text-slate-300" />
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Date Sheet Table */}
          <div className="col-span-7 flex flex-col overflow-hidden border border-[#8FA8BC]">
            <div
              className={`border-b border-[#8FA8BC] ${activeTemplate.titleBarBg} px-2 py-0.5 text-center text-[8.5px] font-extrabold tracking-wide text-slate-900`}
            >
              EXAMINATION SCHEDULE / DATE SHEET
            </div>
            <table className="w-full flex-1 border-collapse text-[8.5px]">
              <thead>
                <tr className={`${activeTemplate.accentBg} text-[8px] font-bold uppercase tracking-wide text-white`}>
                  <th className="w-[24%] border-r border-white/25 px-1.5 py-1 text-center">
                    DATE
                  </th>
                  <th
                    className={`px-2 py-1 text-center ${
                      showTiming ? "border-r border-white/25" : ""
                    }`}
                  >
                    SUBJECT
                  </th>
                  {showTiming && (
                    <th className="w-[36%] px-1.5 py-1 text-center">
                      TIMING
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {groupedSchedule.map((group, gIdx) => {
                  const bgClass = gIdx % 2 === 1 ? "bg-[#F1F6FA]" : "bg-white";
                  const multi = group.items.length > 1;
                  const day = getDayName(group.date);
                  return group.items.map((r, iIdx) => (
                    <tr
                      key={r.id}
                      className={`${bgClass} ${
                        iIdx === 0
                          ? "border-t border-[#8FA8BC]"
                          : "border-t border-dashed border-[#B8CBD9]"
                      }`}
                    >
                      {iIdx === 0 && (
                        <td
                          rowSpan={group.items.length}
                          className="border-r border-[#B8CBD9] px-1 py-0.5 text-center align-middle leading-tight"
                        >
                          <div className="font-bold text-slate-900">
                            {formatDateSlash(group.date)}
                          </div>
                          {day && (
                            <div className="text-[7px] font-semibold uppercase text-slate-500">
                              {day}
                            </div>
                          )}
                        </td>
                      )}
                      <td
                        className={`px-2 py-0.5 text-left font-bold text-slate-900 ${
                          showTiming ? "border-r border-[#B8CBD9]" : ""
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="truncate">{r.subject}</span>
                          {multi && (
                            <span
                              className={`shrink-0 rounded px-1 text-[6.5px] font-extrabold uppercase ${
                                r.shift === "SHIFT_2"
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-blue-100 text-blue-800"
                              }`}
                            >
                              {r.shift === "SHIFT_2"
                                ? "S2"
                                : r.shift === "SHIFT_1"
                                  ? "S1"
                                  : `P${iIdx + 1}`}
                            </span>
                          )}
                        </div>
                      </td>
                      {showTiming && (
                        <td className="px-1 py-0.5 text-center font-semibold text-slate-800 whitespace-nowrap">
                          {r.timing}
                        </td>
                      )}
                    </tr>
                  ));
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Compact Instructions + Signatures Footer */}
        <div className="px-3 pb-2 space-y-1">
          {showInstructions && instructions.trim() && (
            <div className="rounded border border-slate-200 bg-slate-50 px-2 py-1 text-[7.5px] leading-snug text-slate-700">
              <span className={`font-extrabold uppercase tracking-wide ${activeTemplate.textAccent}`}>
                Note:{" "}
              </span>
              <span
                className="[&_ul]:inline [&_ul]:list-none [&_li]:inline [&_li]:mr-2"
                dangerouslySetInnerHTML={{ __html: instructionsHtml }}
              />
            </div>
          )}

          <div className="flex items-end justify-between px-2 pt-1 text-[8px] font-bold text-slate-700">
            <div className="flex flex-col items-center">
              {teacherSig ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={teacherSig} alt="Class Teacher" className="mb-0.5 h-6 object-contain" />
              ) : (
                <div className="h-6" />
              )}
              <div className="mb-0.5 h-px w-24 bg-slate-400" />
              Class Teacher
            </div>

            <span className={`italic font-extrabold ${activeTemplate.textAccent}`}>
              Best Wishes!
            </span>

            <div className="flex items-end gap-4">
              <div className="flex flex-col items-center">
                {principalSig ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={principalSig} alt="Principal" className="mb-0.5 h-6 object-contain" />
                ) : (
                  <div className="h-6" />
                )}
                <div className="mb-0.5 h-px w-24 bg-slate-400" />
                Principal
              </div>

              {!isPrint && (
                <div className="flex items-center gap-1.5 print:hidden">
                  <button
                    type="button"
                    onClick={() => {
                      const next = docStatus === "FINAL" ? "DRAFT" : "FINAL";
                      setDocStatus(next);
                      persistState(next);
                      showSuccess(
                        next === "FINAL" ? "Admit Card saved as Final!" : "Saved as Draft."
                      );
                    }}
                    title={
                      docStatus === "FINAL" ? "Final Saved (click to unlock)" : "Save Admit Card"
                    }
                    aria-label="Save Admit Card"
                    className={`no-btn-anim inline-flex h-7 w-7 items-center justify-center rounded-lg border transition shadow-xs ${
                      docStatus === "FINAL"
                        ? "border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white"
                        : "border-slate-200 bg-white text-slate-700 hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-700"
                    }`}
                  >
                    {docStatus === "FINAL" ? (
                      <Lock className="h-3.5 w-3.5" />
                    ) : (
                      <Save className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    title="Print 3 Admit Cards per A4 Sheet"
                    aria-label="Print Admit Cards"
                    className="no-btn-anim inline-flex h-7 w-7 items-center justify-center rounded-lg border border-blue-200 bg-blue-600 text-white shadow-xs transition hover:bg-blue-700"
                  >
                    <Printer className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Chunk all class students into pages of 3 for A4 Portrait printing
  const printPages = useMemo(() => {
    const list: Array<StudentRecord | null> =
      classStudents.length > 0 ? classStudents : [null];
    const pages: Array<Array<StudentRecord | null>> = [];
    for (let i = 0; i < list.length; i += 3) {
      pages.push(list.slice(i, i + 3));
    }
    return pages;
  }, [classStudents]);

  // =========================
  // VIEW 2: SPLIT-SCREEN STUDIO
  // =========================
  return (
    <div className="space-y-4 pb-4">
      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 6mm;
          }
          body * {
            visibility: hidden;
          }
          .admit-print-root,
          .admit-print-root * {
            visibility: visible;
          }
          .admit-print-root {
            position: absolute;
            inset: 0;
            width: 100%;
            background: white !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .admit-print-page {
            page-break-after: always;
            break-after: page;
          }
          .admit-print-page:last-child {
            page-break-after: auto;
            break-after: auto;
          }
        }
      `}</style>
      {/* Split Screen */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 items-stretch">
        {/* LEFT PANEL — EDITOR (5/12) */}
        <div className="flex flex-col gap-4 xl:col-span-5 print:hidden">
          {/* Exam & Template Info */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#243456] dark:bg-[#111B30] space-y-3">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Header &amp; Display
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  Document Type
                </label>
                <select
                  value={docType}
                  onChange={(e) =>
                    setDocType(e.target.value as "Admit Card" | "Date Sheet" | "Roll Number Slip")
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold outline-none focus:border-blue-500 dark:border-[#2A3B5F] dark:bg-[#0D1628]"
                >
                  <option value="Admit Card">Admit Card</option>
                  <option value="Date Sheet">Date Sheet</option>
                  <option value="Roll Number Slip">Roll Number Slip</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  Exam Name
                </label>
                <input
                  value={examName}
                  onChange={(e) => setExamName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold outline-none focus:border-blue-500 dark:border-[#2A3B5F] dark:bg-[#0D1628]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  Class
                </label>
                <select
                  value={selectedClassId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setSelectedClassId(id);
                    const found = classes.find((c) => c.id === id);
                    const secs = found?.sections || [];
                    setSelectedSectionName(secs.length > 1 ? "ALL" : secs[0]?.name || "");
                    setStudentIndex(0);
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold outline-none focus:border-blue-500 dark:border-[#2A3B5F] dark:bg-[#0D1628]"
                >
                  {classes.length === 0 ? (
                    <option value="">No classes</option>
                  ) : (
                    classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))
                  )}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  Section
                </label>
                <select
                  value={selectedSectionName}
                  onChange={(e) => {
                    setSelectedSectionName(e.target.value);
                    setStudentIndex(0);
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold outline-none focus:border-blue-500 dark:border-[#2A3B5F] dark:bg-[#0D1628]"
                >
                  {availableSections.length === 0 ? (
                    <option value="">All</option>
                  ) : (
                    <>
                      {availableSections.length > 1 && (
                        <option value="ALL">
                          {availableSections.length === 2 ? "Both" : "All"} (
                          {availableSections.map((s) => s.name).join(", ")})
                        </option>
                      )}
                      {availableSections.map((sec) => (
                        <option key={sec.id} value={sec.name}>
                          {sec.name}
                        </option>
                      ))}
                    </>
                  )}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {[
                { label: "Photo", val: showPhoto, set: setShowPhoto },
                { label: "Father Name", val: showFatherName, set: setShowFatherName },
                { label: "Timing Col", val: showTiming, set: setShowTiming },
                { label: "Instructions", val: showInstructions, set: setShowInstructions },
              ].map((tog) => (
                <button
                  key={tog.label}
                  type="button"
                  onClick={() => tog.set((v) => !v)}
                  className={`no-btn-anim inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-bold transition ${
                    tog.val
                      ? "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/40 dark:bg-blue-500/15 dark:text-blue-300"
                      : "border-slate-200 bg-slate-100 text-slate-400 dark:border-[#2A3B5F] dark:bg-slate-800"
                  }`}
                >
                  {tog.val ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                  {tog.label}
                </button>
              ))}
            </div>
          </div>

          {/* Subjects / Date / Timing Builder */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#243456] dark:bg-[#111B30] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Subjects, Date &amp; Time
                </h2>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-extrabold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {Math.min(scheduleSlideIndex, Math.max(0, groupedSchedule.length - 1)) + 1} /{" "}
                  {Math.max(1, groupedSchedule.length)}
                </span>
              </div>
              <button
                type="button"
                onClick={handleAddRow}
                className="no-btn-anim inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-blue-700"
              >
                <Plus className="h-3 w-3" /> Add Subject
              </button>
            </div>

            <div className="flex items-center gap-2">
              {/* Previous Slide Arrow */}
              <button
                type="button"
                disabled={scheduleSlideIndex <= 0}
                onClick={() => setScheduleSlideIndex((i) => Math.max(0, i - 1))}
                title="Previous exam date"
                aria-label="Previous exam date"
                className="no-btn-anim inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-xs transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-600 disabled:opacity-35 dark:border-[#2A3B5F] dark:bg-[#0D1628] dark:text-slate-300"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              {/* Active Carousel Slide */}
              <div className="min-w-0 flex-1">
              {(() => {
                const GROUP_THEMES = [
                  {
                    wrap: "border-blue-200 border-l-blue-600 bg-blue-50/75 dark:border-blue-500/30 dark:border-l-blue-500 dark:bg-blue-500/10",
                    header: "text-blue-800 dark:text-blue-200 border-blue-200/70",
                    badge: "bg-blue-600 text-white",
                  },
                  {
                    wrap: "border-amber-200 border-l-amber-500 bg-amber-50/75 dark:border-amber-500/30 dark:border-l-amber-500 dark:bg-amber-500/10",
                    header: "text-amber-800 dark:text-amber-200 border-amber-200/70",
                    badge: "bg-amber-500 text-white",
                  },
                  {
                    wrap: "border-emerald-200 border-l-emerald-600 bg-emerald-50/75 dark:border-emerald-500/30 dark:border-l-emerald-500 dark:bg-emerald-500/10",
                    header: "text-emerald-800 dark:text-emerald-200 border-emerald-200/70",
                    badge: "bg-emerald-600 text-white",
                  },
                  {
                    wrap: "border-purple-200 border-l-purple-600 bg-purple-50/75 dark:border-purple-500/30 dark:border-l-purple-500 dark:bg-purple-500/10",
                    header: "text-purple-800 dark:text-purple-200 border-purple-200/70",
                    badge: "bg-purple-600 text-white",
                  },
                ];

                const safeIdx = Math.min(scheduleSlideIndex, Math.max(0, groupedSchedule.length - 1));
                const group = groupedSchedule[safeIdx];
                if (!group) {
                  return (
                    <div className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-xs font-semibold text-slate-400">
                      Click + Add Subject to begin
                    </div>
                  );
                }

                const isMulti = group.items.length > 1;
                const multiIdx = groupedSchedule
                  .slice(0, safeIdx)
                  .filter((g) => g.items.length > 1).length;
                const theme = isMulti
                  ? GROUP_THEMES[multiIdx % GROUP_THEMES.length]
                  : null;
                const day = getDayName(group.date);

                return (
                    <div
                      key={group.date || "no-date"}
                      className={`rounded-xl border border-l-4 p-2.5 space-y-2 transition ${
                        theme
                          ? theme.wrap
                          : "border-slate-200 border-l-slate-300 bg-slate-50/60 dark:border-[#243456] dark:border-l-slate-600 dark:bg-[#0D1628]"
                      }`}
                    >
                      {isMulti && theme && (
                        <div className={`flex items-center justify-between border-b pb-1.5 text-[10px] font-extrabold ${theme.header}`}>
                          <span>
                            {formatDateSlash(group.date)}
                            {day ? ` (${day})` : ""}
                          </span>
                          <span className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide ${theme.badge}`}>
                            Same Day • {group.items.length} Exams
                          </span>
                        </div>
                      )}

                      {group.items.map((r, rIdx) => (
                        <div
                          key={r.id}
                          className={`space-y-1.5 ${
                            isMulti && rIdx > 0
                              ? "border-t border-dashed border-slate-300/80 pt-2 dark:border-slate-600"
                              : ""
                          }`}
                        >
                          <div className="grid grid-cols-12 items-center gap-1.5">
                            <div className="col-span-5">
                              <input
                                list="school-subjects-list"
                                value={r.subject}
                                onChange={(e) =>
                                  setRows((prev) =>
                                    prev.map((x) =>
                                      x.id === r.id ? { ...x, subject: e.target.value } : x
                                    )
                                  )
                                }
                                placeholder="Subject"
                                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold outline-none focus:border-blue-500 dark:border-[#2A3B5F] dark:bg-[#111B30]"
                              />
                            </div>
                            <div className="col-span-4">
                              <DynamicDatePicker
                                value={r.date}
                                onChange={(nextDate) =>
                                  setRows((prev) =>
                                    prev.map((x) =>
                                      x.id === r.id ? { ...x, date: nextDate } : x
                                    )
                                  )
                                }
                              />
                            </div>
                            <div className="col-span-3 flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => handleAddSameDayRow(r)}
                                title="Add another exam on same day"
                                aria-label="Add another exam on same day"
                                className="no-btn-anim inline-flex h-6 w-6 items-center justify-center rounded-md border border-blue-200 bg-white text-blue-700 hover:bg-blue-600 hover:text-white dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setRows((prev) => prev.filter((x) => x.id !== r.id))
                                }
                                className="no-btn-anim rounded p-1 text-rose-500 hover:bg-rose-50"
                                aria-label="Remove row"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                          <div className="grid grid-cols-12 items-center gap-1.5">
                            <div className="col-span-5">
                              <select
                                value={r.shift || "SINGLE"}
                                onChange={(e) => {
                                  const shift = e.target.value as ScheduleShift;
                                  setRows((prev) =>
                                    prev.map((x) =>
                                      x.id === r.id
                                        ? {
                                            ...x,
                                            shift,
                                            timing:
                                              shift === "SHIFT_1"
                                                ? "09:00 AM – 11:00 AM"
                                                : shift === "SHIFT_2"
                                                  ? "12:00 PM – 02:00 PM"
                                                  : "09:00 AM – 12:00 PM",
                                          }
                                        : x
                                    )
                                  );
                                }}
                                className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10px] font-bold text-slate-600 outline-none focus:border-blue-500 dark:border-[#2A3B5F] dark:bg-[#111B30] dark:text-slate-300"
                              >
                                <option value="SINGLE">Single Exam</option>
                                <option value="SHIFT_1">Shift 1 • Before Lunch</option>
                                <option value="SHIFT_2">Shift 2 • After Lunch</option>
                              </select>
                            </div>
                            <div className="col-span-7">
                              <DynamicTimeRangePicker
                                value={r.timing}
                                onChange={(nextTiming) =>
                                  setRows((prev) =>
                                    prev.map((x) =>
                                      x.id === r.id ? { ...x, timing: nextTiming } : x
                                    )
                                  )
                                }
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                );
              })()}
              </div>

              {/* Next Slide Arrow */}
              <button
                type="button"
                disabled={scheduleSlideIndex >= groupedSchedule.length - 1}
                onClick={() =>
                  setScheduleSlideIndex((i) =>
                    Math.min(Math.max(0, groupedSchedule.length - 1), i + 1)
                  )
                }
                title="Next exam date"
                aria-label="Next exam date"
                className="no-btn-anim inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-xs transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-600 disabled:opacity-35 dark:border-[#2A3B5F] dark:bg-[#0D1628] dark:text-slate-300"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <datalist id="school-subjects-list">
                {subjects.map((sub) => (
                  <option key={sub.id} value={sub.name} />
                ))}
              </datalist>
            </div>

            {/* Carousel Dots */}
            {groupedSchedule.length > 1 && (
              <div className="flex items-center justify-center gap-1.5 pt-0.5">
                {groupedSchedule.map((g, idx) => {
                  const active = idx === Math.min(scheduleSlideIndex, groupedSchedule.length - 1);
                  return (
                    <button
                      key={g.date || idx}
                      type="button"
                      onClick={() => setScheduleSlideIndex(idx)}
                      title={`${formatDateSlash(g.date)} (${g.items.length} exam${g.items.length > 1 ? "s" : ""})`}
                      className={`no-btn-anim h-1.5 rounded-full transition-all ${
                        active
                          ? "w-5 bg-blue-600"
                          : "w-1.5 bg-slate-300 hover:bg-blue-400 dark:bg-slate-600"
                      }`}
                    />
                  );
                })}
              </div>
            )}
          </div>

        </div>

        {/* RIGHT PANEL — LIVE 3-UP A4 ADMIT CARD PREVIEW (7/12) */}
        <div className="flex flex-col justify-center xl:col-span-7 space-y-2 print:hidden">
          {renderAdmitCard(currentStudent, false)}
          <div className="flex items-center justify-between px-1 text-[10px] font-bold text-slate-400">
            <span>A4 Print Layout: 3 Admit Cards / Sheet (198mm × 91mm each)</span>
            <span>
              {classStudents.length} Students → {printPages.length} A4 Page
              {printPages.length > 1 ? "s" : ""}
            </span>
          </div>
        </div>
      </div>


      {/* BOTTOM ROW — BALANCED FULL-WIDTH (ZERO EMPTY SPACE) */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 items-stretch print:hidden">
        <div className="xl:col-span-7 flex flex-col">
          {/* Instructions — Rich Text Editor */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex-1 flex flex-col dark:border-[#243456] dark:bg-[#111B30] space-y-2">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Instructions
            </h2>
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50/70 dark:border-[#2A3B5F] dark:bg-[#0D1628]">
              <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 px-2.5 py-1.5 dark:border-[#2A3B5F]">
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    applyRichFormat("bold");
                  }}
                  title="Bold"
                  className="no-btn-anim rounded p-1 text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-700"
                >
                  <Bold className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    applyRichFormat("italic");
                  }}
                  title="Italic"
                  className="no-btn-anim rounded p-1 text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-700"
                >
                  <Italic className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    applyRichFormat("underline");
                  }}
                  title="Underline"
                  className="no-btn-anim rounded p-1 text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-700"
                >
                  <Underline className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    applyRichFormat("insertUnorderedList");
                  }}
                  title="Bullet List"
                  className="no-btn-anim rounded p-1 text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-700"
                >
                  <List className="h-3.5 w-3.5" />
                </button>

                <span className="mx-1 h-4 w-px bg-slate-200 dark:bg-slate-700" />

                <div className="flex items-center gap-1">
                  {["#0F172A", "#DC2626", "#2563EB", "#16A34A", "#EA580C"].map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setInstColor(hex);
                        applyRichFormat("foreColor", hex);
                      }}
                      title={`Text color ${hex}`}
                      className="no-btn-anim h-4 w-4 rounded-full border border-white shadow-xs ring-1 ring-slate-300 transition hover:scale-110"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                  <label
                    title="Custom text color"
                    className="ml-0.5 inline-flex h-5 cursor-pointer items-center gap-1 rounded border border-slate-200 bg-white px-1 text-[10px] font-bold text-slate-600 hover:bg-slate-100 dark:border-[#2A3B5F] dark:bg-[#111B30] dark:text-slate-300"
                  >
                    <span className="underline" style={{ color: instColor }}>
                      A
                    </span>
                    <input
                      type="color"
                      value={instColor}
                      onChange={(e) => {
                        setInstColor(e.target.value);
                        applyRichFormat("foreColor", e.target.value);
                      }}
                      className="h-3.5 w-3.5 cursor-pointer border-0 bg-transparent p-0"
                    />
                  </label>
                </div>
              </div>

              <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                onInput={(e) => {
                  const el = e.currentTarget;
                  setInstructionsHtml(el.innerHTML);
                  setInstructions(el.innerText);
                }}
                className="min-h-[72px] w-full bg-transparent px-3 py-2 text-xs font-medium leading-relaxed text-slate-700 outline-none [&_ul]:list-disc [&_ul]:pl-5 dark:text-slate-200"
              >
                Students must bring their admit card and stationery. Reach the examination hall 15 minutes before reporting time.
              </div>
            </div>
          </div>
        </div>
        <div className="xl:col-span-5 flex flex-col">
          {/* Signatures Upload */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex-1 flex flex-col justify-between dark:border-[#243456] dark:bg-[#111B30] space-y-3">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Upload Signatures
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {/* Class Teacher */}
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 text-center dark:border-[#2A3B5F] dark:bg-[#0D1628]">
                <input
                  ref={teacherFileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleUploadSig(e.target.files?.[0], "teacher")}
                />
                {teacherSig ? (
                  <div className="relative flex flex-col items-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={teacherSig} alt="Teacher signature" className="h-10 object-contain" />
                    <button
                      type="button"
                      onClick={() => setTeacherSig(null)}
                      className="no-btn-anim absolute -right-1 -top-1 rounded-full bg-rose-500 p-0.5 text-white"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => teacherFileRef.current?.click()}
                    className="no-btn-anim flex w-full flex-col items-center gap-1 py-1 text-[11px] font-bold text-blue-600"
                  >
                    <Upload className="h-4 w-4" />
                    Class Teacher Sign
                  </button>
                )}
              </div>

              {/* Principal */}
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 text-center dark:border-[#2A3B5F] dark:bg-[#0D1628]">
                <input
                  ref={principalFileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleUploadSig(e.target.files?.[0], "principal")}
                />
                {principalSig ? (
                  <div className="relative flex flex-col items-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={principalSig} alt="Principal signature" className="h-10 object-contain" />
                    <button
                      type="button"
                      onClick={() => setPrincipalSig(null)}
                      className="no-btn-anim absolute -right-1 -top-1 rounded-full bg-rose-500 p-0.5 text-white"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => principalFileRef.current?.click()}
                    className="no-btn-anim flex w-full flex-col items-center gap-1 py-1 text-[11px] font-bold text-blue-600"
                  >
                    <Upload className="h-4 w-4" />
                    Principal Sign
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PRINT-ONLY ROOT: 3 Admit Cards per A4 Portrait Sheet with dashed cut guides */}
      <div className="admit-print-root hidden print:block">
        {printPages.map((pageCards, pIdx) => (
          <div key={pIdx} className="admit-print-page flex flex-col justify-start">
            {pageCards.map((stu, cIdx) => (
              <React.Fragment key={stu?.id || `sample-${pIdx}-${cIdx}`}>
                {renderAdmitCard(stu, true)}
                {cIdx < pageCards.length - 1 && (
                  <div className="my-[1.8mm] border-b border-dashed border-slate-400" />
                )}
              </React.Fragment>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};
