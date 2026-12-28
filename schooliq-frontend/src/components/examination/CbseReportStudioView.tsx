"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  Download,
  Lock,
  Printer,
  Save,
  Search,
  Unlock,
  Upload,
  User,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { getActiveAuthSession } from "@/services/masterAdminStore";
import { useToast } from "@/components/ui/Toast";
import {
  CBSE_CONFIG_UPDATED_EVENT,
  CbseReportConfig,
  DEFAULT_CBSE_REPORT_CONFIG,
  loadCbseReportConfig,
  resolveSubjectsForClass,
  resolveTermLimitsForClass,
} from "@/lib/cbseReportConfig";

type SchoolSection = { id: string; name: string };
type SchoolClass = { id: string; name: string; sections?: SchoolSection[] };
type AcademicSession = { id: string; name: string; isCurrent?: boolean };

type StudentRecord = {
  id: string;
  admissionNo?: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  fatherName?: string;
  motherName?: string;
  dateOfBirth?: string;
  houseName?: string;
  currentClass?: string;
  className?: string;
  currentSection?: string;
  sectionName?: string;
  photoUrl?: string | null;
  recordType?: string;
};

type TermScores = {
  pt: string; // MM-05
  nb: string; // MM-02
  se: string; // MM-03
  sa: string; // MM-40
};

type SubjectRow = {
  id: string;
  name: string;
  term1: TermScores;
  term2: TermScores;
};

type CoScholasticRow = {
  id: string;
  area: string;
  term1: "" | "A" | "B" | "C";
  term2: "" | "A" | "B" | "C";
};

type SavedReport = {
  subjects: SubjectRow[];
  coScholastic: CoScholasticRow[];
  presentDays: string;
  totalDays: string;
  remarks: string;
  promotedTo: string;
  teacherSignText: string;
  teacherSignImg: string | null;
  principalSignImg: string | null;
  isFinalLocked: boolean;
  updatedAt: string;
};

const EMPTY_TERM: TermScores = { pt: "", nb: "", se: "", sa: "" };

const DEFAULT_SUBJECTS: SubjectRow[] = [
  { id: "sub-eng", name: "ENGLISH", term1: { ...EMPTY_TERM }, term2: { ...EMPTY_TERM } },
  { id: "sub-hin", name: "HINDI", term1: { ...EMPTY_TERM }, term2: { ...EMPTY_TERM } },
  { id: "sub-math", name: "MATHEMATICS", term1: { ...EMPTY_TERM }, term2: { ...EMPTY_TERM } },
];

const DEFAULT_CO_SCHOLASTIC: CoScholasticRow[] = [
  { id: "co-social", area: "Social Knowledge", term1: "", term2: "" },
  { id: "co-art", area: "Art Education", term1: "", term2: "" },
  { id: "co-hpe", area: "Health & Physical Education", term1: "", term2: "" },
  { id: "co-disc", area: "Discipline", term1: "", term2: "" },
];

const GRADING_SCALE = [
  { range: "91-100", grade: "A1", desc: "Outstanding" },
  { range: "81-90", grade: "A2", desc: "Excellent" },
  { range: "71-80", grade: "B1", desc: "Very Good" },
  { range: "61-70", grade: "B2", desc: "Good" },
  { range: "51-60", grade: "C1", desc: "Satisfactory" },
  { range: "41-50", grade: "C2", desc: "Average" },
  { range: "33-40", grade: "D", desc: "Below Average" },
  { range: "32 & Below", grade: "E", desc: "Needs Attention" },
];

function getCbseGrade(pct: number): string {
  if (pct >= 91) return "A1";
  if (pct >= 81) return "A2";
  if (pct >= 71) return "B1";
  if (pct >= 61) return "B2";
  if (pct >= 51) return "C1";
  if (pct >= 41) return "C2";
  if (pct >= 33) return "D";
  return "E";
}

function getStudentName(s: StudentRecord): string {
  const combined = `${s.firstName || ""} ${s.lastName || ""}`.trim();
  return combined || s.fullName || "Student";
}

function getStudentClass(s: StudentRecord): string {
  return (s.currentClass || s.className || "").trim();
}

function getStudentSection(s: StudentRecord): string {
  return (s.currentSection || s.sectionName || "").trim();
}

function parseNum(v: string): number | null {
  const t = v.trim();
  if (t === "") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

function sumTerm(t: TermScores): { obtained: number; filled: number; hasAny: boolean } {
  const vals = [parseNum(t.pt), parseNum(t.nb), parseNum(t.se), parseNum(t.sa)];
  let obtained = 0;
  let filled = 0;
  for (const v of vals) {
    if (v !== null) {
      obtained += v;
      filled += 1;
    }
  }
  return { obtained, filled, hasAny: filled > 0 };
}

function fmtNum(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1).replace(/\.0$/, "");
}

function formatDob(dob?: string): string {
  if (!dob) return "—";
  return dob.slice(0, 10);
}

// Crisp SVG Circular Ring Gauge
const RingGauge: React.FC<{
  percent: number;
  color: string;
  trackColor: string;
  label: string;
  centerTop: string;
  centerSub?: string;
}> = ({ percent, color, trackColor, label, centerTop, centerSub }) => {
  const clamped = Math.max(0, Math.min(100, percent));
  const r = 27;
  const c = 2 * Math.PI * r;
  const offset = c - (clamped / 100) * c;
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative h-[68px] w-[68px]">
        <svg viewBox="0 0 68 68" className="h-full w-full -rotate-90">
          <circle
            cx="34"
            cy="34"
            r={r}
            fill="none"
            stroke={trackColor}
            strokeWidth="5.5"
          />
          <circle
            cx="34"
            cy="34"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={offset}
            className="transition-all duration-300"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
          <span className="text-[12px] font-extrabold text-slate-900 dark:text-white">
            {centerTop}
          </span>
          {centerSub && (
            <span className="mt-0.5 text-[9px] font-bold text-slate-500 dark:text-slate-400">
              {centerSub}
            </span>
          )}
        </div>
      </div>
      <span className="text-[9.5px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {label}
      </span>
    </div>
  );
};

export const CbseReportStudioView: React.FC = () => {
  const { success: showSuccess } = useToast();

  // Tenant Branding (zero hardcoded school identity)
  const [schoolName, setSchoolName] = useState("Your School");
  const [schoolCode, setSchoolCode] = useState("SCHOOL");
  const [schoolAddress, setSchoolAddress] = useState("");
  const [schoolAffNo, setSchoolAffNo] = useState("");
  const [schoolPhone, setSchoolPhone] = useState("");
  const [schoolEmail, setSchoolEmail] = useState("");
  const [schoolLogo, setSchoolLogo] = useState<string | null>(null);

  // Real DB data
  const [sessions, setSessions] = useState<AcademicSession[]>([]);
  const [sessionLabel, setSessionLabel] = useState("2026-27");
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [allStudents, setAllStudents] = useState<StudentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Student Selector Popover
  const [selectedClassName, setSelectedClassName] = useState("");
  const [selectedSectionName, setSelectedSectionName] = useState("ALL");
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [studentSearch, setStudentSearch] = useState("");
  const pickerRef = useRef<HTMLDivElement | null>(null);

  // Editor Tabs
  const [activeTab, setActiveTab] = useState<"scholastic" | "co-scholastic" | "attendance">(
    "scholastic"
  );
  const [activeTerm, setActiveTerm] = useState<"term1" | "term2">("term1");
  const [zoom, setZoom] = useState(90);

  // Active Report Card State
  const [subjects, setSubjects] = useState<SubjectRow[]>(DEFAULT_SUBJECTS);
  const [coScholastic, setCoScholastic] = useState<CoScholasticRow[]>(DEFAULT_CO_SCHOLASTIC);
  const [presentDays, setPresentDays] = useState("");
  const [totalDays, setTotalDays] = useState("");
  const [remarks, setRemarks] = useState("Consistent progress throughout the academic session.");
  const [promotedTo, setPromotedTo] = useState("");
  const [teacherSignText, setTeacherSignText] = useState("");
  const [teacherSignImg, setTeacherSignImg] = useState<string | null>(null);
  const [principalSignImg, setPrincipalSignImg] = useState<string | null>(null);
  const [isFinalLocked, setIsFinalLocked] = useState(false);
  const [reportConfig, setReportConfig] = useState<CbseReportConfig>(DEFAULT_CBSE_REPORT_CONFIG);
  const hasHydratedRef = useRef(false);

  // Sync Report Setting config in real time
  useEffect(() => {
    const sync = () => {
      const code = getActiveAuthSession()?.tenant?.schoolCode || schoolCode || "SCHOOL";
      setReportConfig(loadCbseReportConfig(code));
    };
    const raf = requestAnimationFrame(sync);
    window.addEventListener(CBSE_CONFIG_UPDATED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener(CBSE_CONFIG_UPDATED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [schoolCode]);

  const teacherFileRef = useRef<HTMLInputElement | null>(null);
  const principalFileRef = useRef<HTMLInputElement | null>(null);

  // Close student picker on outside click
  useEffect(() => {
    if (!pickerOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setPickerOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, [pickerOpen]);

  // Hydrate tenant branding + real classes/sections/students from DB
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const s = getActiveAuthSession();
      if (s?.tenant?.name) setSchoolName(s.tenant.name);
      if (s?.tenant?.schoolCode) setSchoolCode(s.tenant.schoolCode);
      const addr = [s?.tenant?.city, s?.tenant?.state].filter(Boolean).join(", ");
      if (addr) setSchoolAddress(addr);
      const t = s?.tenant as
        | {
            affiliationNo?: string;
            contactPhone?: string;
            contactEmail?: string;
            branding?: { logoUrl?: string };
          }
        | undefined;
      if (t?.affiliationNo) setSchoolAffNo(t.affiliationNo);
      if (t?.contactPhone) setSchoolPhone(t.contactPhone);
      if (t?.contactEmail) setSchoolEmail(t.contactEmail);
      if (t?.branding?.logoUrl) setSchoolLogo(t.branding.logoUrl);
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
        if (ctx?.school) {
          if (ctx.school.name) setSchoolName(ctx.school.name);
          if (ctx.school.schoolCode) setSchoolCode(ctx.school.schoolCode);
          if (ctx.school.logoUrl) setSchoolLogo(ctx.school.logoUrl);
          const fullAddr = [ctx.school.address, ctx.school.city, ctx.school.state]
            .filter(Boolean)
            .join(", ");
          if (fullAddr) setSchoolAddress(fullAddr);
        }

        const sList: AcademicSession[] = Array.isArray(ctx?.academicSessions)
          ? ctx.academicSessions
          : [];
        if (sList.length > 0) {
          setSessions(sList);
          const curr = sList.find((x) => x.isCurrent) || sList[0];
          if (curr?.name) setSessionLabel(curr.name);
        }

        const stuRows: StudentRecord[] = Array.isArray(stuData?.students)
          ? stuData.students
          : Array.isArray(stuData?.data)
            ? stuData.data
            : Array.isArray(stuData)
              ? stuData
              : [];
        const regular = stuRows.filter((st) => st.recordType !== "EXAM_CANDIDATE");
        setAllStudents(regular);

        // Merge duplicate class names across sessions
        const merged = new Map<string, SchoolClass>();
        const rawClasses: SchoolClass[] = Array.isArray(ctx?.classes) ? ctx.classes : [];
        for (const c of rawClasses) {
          const key = (c.name || "").trim().toLowerCase();
          if (!key) continue;
          const prev = merged.get(key);
          if (!prev) {
            merged.set(key, {
              id: c.id,
              name: c.name.trim(),
              sections: [...(c.sections || [])],
            });
          } else {
            const seen = new Set((prev.sections || []).map((x) => x.name.toUpperCase()));
            for (const sec of c.sections || []) {
              if (!seen.has(sec.name.toUpperCase())) {
                seen.add(sec.name.toUpperCase());
                prev.sections = [...(prev.sections || []), sec];
              }
            }
          }
        }
        const classList = Array.from(merged.values());
        setClasses(classList);

        if (regular.length > 0) {
          const firstStu = regular[0];
          setSelectedClassName(getStudentClass(firstStu));
          setSelectedSectionName(getStudentSection(firstStu) || "ALL");
          setSelectedStudentId(firstStu.id);
        } else if (classList.length > 0) {
          setSelectedClassName(classList[0].name);
          setSelectedSectionName(classList[0].sections?.[0]?.name || "ALL");
        }
      })
      .catch(() => {
        // Keep studio usable offline
      })
      .finally(() => setLoading(false));

    return () => cancelAnimationFrame(raf);
  }, []);

  const selectedClass = useMemo(
    () =>
      classes.find(
        (c) => c.name.trim().toLowerCase() === selectedClassName.trim().toLowerCase()
      ) || null,
    [classes, selectedClassName]
  );

  const availableSections = useMemo(() => selectedClass?.sections || [], [selectedClass]);

  const filteredStudents = useMemo(() => {
    const cls = selectedClassName.toLowerCase().trim();
    const sec = selectedSectionName.toLowerCase().trim();
    const q = studentSearch.toLowerCase().trim();
    return allStudents
      .filter((s) => {
        if (cls && getStudentClass(s).toLowerCase() !== cls) return false;
        if (sec && sec !== "all" && getStudentSection(s).toLowerCase() !== sec) return false;
        if (q) {
          const hay = `${getStudentName(s)} ${s.admissionNo || ""}`.toLowerCase();
          return hay.includes(q);
        }
        return true;
      })
      .sort((a, b) => getStudentName(a).localeCompare(getStudentName(b)));
  }, [allStudents, selectedClassName, selectedSectionName, studentSearch]);

  const activeStudent = useMemo(
    () => allStudents.find((s) => s.id === selectedStudentId) || filteredStudents[0] || null,
    [allStudents, selectedStudentId, filteredStudents]
  );

  // Real-time resolved limits & branding from Report Setting
  const activeClassName = activeStudent ? getStudentClass(activeStudent) : selectedClassName;
  const activeSectionName = activeStudent ? getStudentSection(activeStudent) : selectedSectionName;
  const term1Limits = useMemo(
    () => resolveTermLimitsForClass(reportConfig, activeClassName, "term1"),
    [reportConfig, activeClassName]
  );
  const term2Limits = useMemo(
    () => resolveTermLimitsForClass(reportConfig, activeClassName, "term2"),
    [reportConfig, activeClassName]
  );
  const activeLimits = activeTerm === "term1" ? term1Limits : term2Limits;

  const displaySchoolName = reportConfig.schoolName || schoolName;
  const displayAddress = reportConfig.addressLine || schoolAddress;
  const displayLogo = reportConfig.logoUrl || schoolLogo;
  const displaySession = reportConfig.sessionOverride || sessionLabel;
  const displayHeading = reportConfig.reportHeading || "Annual Progress Report";
  const displayBanner = reportConfig.scholasticBanner || "SCHOLASTIC REPORT";
  const displayCelebration = reportConfig.celebrationText || "Congratulations!";
  const displayLeftSign = reportConfig.leftSignatureLabel || "CLASS TEACHER";
  const displayRightSign = reportConfig.rightSignatureLabel || "PRINCIPAL";
  const displayAffLine =
    reportConfig.affiliationLine ||
    (schoolAffNo ? `AFFILIATED TO C.B.S.E. | AFF. NO.: ${schoolAffNo}` : "C.B.S.E. PATTERN");
  const displayPhoneEmailLine =
    reportConfig.phoneEmailLine ||
    [schoolPhone ? `PH.: ${schoolPhone}` : "", schoolEmail ? `EMAIL: ${schoolEmail}` : ""]
      .filter(Boolean)
      .join(" | ");

  // Scoped storage key per tenant + session + student
  const storageKey = useMemo(() => {
    const sid = activeStudent?.id || "sample";
    return `schooliq_cbse_report_${schoolCode}_${sessionLabel}_${sid}`
      .toLowerCase()
      .replace(/[^a-z0-9_]+/g, "_");
  }, [schoolCode, sessionLabel, activeStudent]);

  // Load saved report when student or session changes
  useEffect(() => {
    hasHydratedRef.current = false;
    const raf = requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem(storageKey);
        if (raw) {
          const saved = JSON.parse(raw) as SavedReport;
          setSubjects(
            Array.isArray(saved.subjects) && saved.subjects.length > 0
              ? saved.subjects
              : DEFAULT_SUBJECTS
          );
          setCoScholastic(
            Array.isArray(saved.coScholastic) && saved.coScholastic.length > 0
              ? saved.coScholastic
              : DEFAULT_CO_SCHOLASTIC
          );
          setPresentDays(saved.presentDays || "");
          setTotalDays(saved.totalDays || "");
          setRemarks(saved.remarks || "Consistent progress throughout the academic session.");
          setPromotedTo(saved.promotedTo || "");
          setTeacherSignText(saved.teacherSignText || "");
          setTeacherSignImg(saved.teacherSignImg ?? null);
          setPrincipalSignImg(saved.principalSignImg ?? null);
          setIsFinalLocked(Boolean(saved.isFinalLocked));
        } else {
          const profSubjects = resolveSubjectsForClass(
            reportConfig,
            activeClassName,
            activeSectionName
          );
          setSubjects(
            profSubjects && profSubjects.length > 0
              ? profSubjects.map((name, i) => ({
                  id: `sub-cfg-${i}`,
                  name,
                  term1: { ...EMPTY_TERM },
                  term2: { ...EMPTY_TERM },
                }))
              : DEFAULT_SUBJECTS
          );
          setCoScholastic(
            reportConfig.coScholasticIndicators.map((area, i) => ({
              id: `co-cfg-${i}`,
              area,
              term1: "",
              term2: "",
            }))
          );
          setPresentDays("");
          setTotalDays("");
          setRemarks(
            reportConfig.defaultRemarks || "Consistent progress throughout the academic session."
          );
          setPromotedTo("");
          setTeacherSignText("");
          setTeacherSignImg(null);
          setPrincipalSignImg(null);
          setIsFinalLocked(false);
        }
      } catch {
        // Ignore parse error
      }
      hasHydratedRef.current = true;
    });
    return () => cancelAnimationFrame(raf);
  }, [storageKey]);

  // Real-time sync of subjects & co-scholastic indicators from Report Setting
  useEffect(() => {
    if (!hasHydratedRef.current) return;

    const raf = requestAnimationFrame(() => {
      const profSubjects = resolveSubjectsForClass(
        reportConfig,
        activeClassName,
        activeSectionName
      );
      if (profSubjects && profSubjects.length > 0) {
        setSubjects((prev) => {
          const nextNames = profSubjects.map((n) => n.trim().toUpperCase()).filter(Boolean);
          const prevNames = prev.map((s) => s.name.trim().toUpperCase());
          if (
            nextNames.length === prevNames.length &&
            nextNames.every((n, i) => n === prevNames[i])
          ) {
            return prev;
          }
          const byName = new Map(
            prev.map((s) => [s.name.trim().toUpperCase(), s] as const)
          );
          return profSubjects.map((name, i) => {
            const existing = byName.get(name.trim().toUpperCase());
            return existing
              ? { ...existing, name }
              : {
                  id: `sub-cfg-${i}`,
                  name,
                  term1: { ...EMPTY_TERM },
                  term2: { ...EMPTY_TERM },
                };
          });
        });
      }

      if (reportConfig.coScholasticIndicators.length > 0) {
        setCoScholastic((prev) => {
          const nextAreas = reportConfig.coScholasticIndicators
            .map((a) => a.trim().toUpperCase())
            .filter(Boolean);
          const prevAreas = prev.map((c) => c.area.trim().toUpperCase());
          if (
            nextAreas.length === prevAreas.length &&
            nextAreas.every((a, i) => a === prevAreas[i])
          ) {
            return prev;
          }
          const byArea = new Map(
            prev.map((c) => [c.area.trim().toUpperCase(), c] as const)
          );
          return reportConfig.coScholasticIndicators.map((area, i) => {
            const existing = byArea.get(area.trim().toUpperCase());
            return existing
              ? { ...existing, area }
              : {
                  id: `co-cfg-${i}`,
                  area,
                  term1: "",
                  term2: "",
                };
          });
        });
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [reportConfig, activeClassName, activeSectionName]);

  const persistReport = (toastMsg?: string, lockOverride?: boolean) => {
    const nextLocked = lockOverride !== undefined ? lockOverride : isFinalLocked;
    const payload: SavedReport = {
      subjects,
      coScholastic,
      presentDays,
      totalDays,
      remarks,
      promotedTo,
      teacherSignText,
      teacherSignImg,
      principalSignImg,
      isFinalLocked: nextLocked,
      updatedAt: new Date().toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    try {
      localStorage.setItem(storageKey, JSON.stringify(payload));
      if (toastMsg) showSuccess(toastMsg);
    } catch {
      // Ignore quota errors
    }
  };

  // Auto-save edits
  useEffect(() => {
    if (!hasHydratedRef.current || isFinalLocked) return;
    const t = setTimeout(() => persistReport(), 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    subjects,
    coScholastic,
    presentDays,
    totalDays,
    remarks,
    promotedTo,
    teacherSignText,
    teacherSignImg,
    principalSignImg,
  ]);

  // Live Scholastic Calculations
  const metrics = useMemo(() => {
    let t1Filled = 0;
    let t2Filled = 0;
    const totalPossibleFields = subjects.length * 4;
    let grandMax = 0;
    let grandObtained = 0;

    const rows: Array<{
      id: string;
      t1Total: number | null;
      t2Total: number | null;
      t1Grade: string;
      t2Grade: string;
      grandTotal: number | null;
      grandGrade: string;
    }> = [];

    for (const s of subjects) {
      const a = sumTerm(s.term1);
      const b = sumTerm(s.term2);
      t1Filled += a.filled;
      t2Filled += b.filled;

      const rowMax =
        (a.hasAny ? term1Limits.termMax : 0) + (b.hasAny ? term2Limits.termMax : 0);
      const rowObt = a.obtained + b.obtained;
      if (rowMax > 0) {
        grandMax += rowMax;
        grandObtained += rowObt;
      }
      const rowPct = rowMax > 0 ? (rowObt / rowMax) * 100 : null;
      rows.push({
        id: s.id,
        t1Total: a.hasAny ? a.obtained : null,
        t2Total: b.hasAny ? b.obtained : null,
        t1Grade:
          a.hasAny && term1Limits.termMax > 0
            ? getCbseGrade((a.obtained / term1Limits.termMax) * 100)
            : "—",
        t2Grade:
          b.hasAny && term2Limits.termMax > 0
            ? getCbseGrade((b.obtained / term2Limits.termMax) * 100)
            : "—",
        grandTotal: rowMax > 0 ? rowObt : null,
        grandGrade: rowPct !== null ? getCbseGrade(rowPct) : "—",
      });
    }

    const overallPct = grandMax > 0 ? (grandObtained / grandMax) * 100 : 0;
    const overallGrade = grandMax > 0 ? getCbseGrade(overallPct) : "—";
    const isPass = grandMax > 0 && overallPct >= 33;
    const completionPct =
      totalPossibleFields > 0
        ? Math.round(((t1Filled + t2Filled) / (totalPossibleFields * 2)) * 100)
        : 0;

    return {
      rows,
      grandMax,
      grandObtained,
      overallPct,
      overallGrade,
      isPass,
      t1Filled,
      t2Filled,
      totalPossibleFields,
      completionPct,
    };
  }, [subjects, term1Limits.termMax, term2Limits.termMax]);

  const handleScoreChange = (
    subId: string,
    field: keyof TermScores,
    raw: string,
    max: number
  ) => {
    if (isFinalLocked) return;
    if (raw !== "" && !/^\d+(\.\d*)?$/.test(raw)) return;
    let next = raw;
    if (raw !== "") {
      const n = Number(raw);
      if (n > max) next = String(max);
    }
    setSubjects((prev) =>
      prev.map((s) =>
        s.id === subId
          ? {
              ...s,
              [activeTerm]: {
                ...s[activeTerm],
                [field]: next,
              },
            }
          : s
      )
    );
  };

  const handleUploadSig = (file: File | undefined, target: "teacher" | "principal") => {
    if (!file || isFinalLocked) return;
    const reader = new FileReader();
    reader.onload = () => {
      const url = typeof reader.result === "string" ? reader.result : null;
      if (target === "teacher") setTeacherSignImg(url);
      else setPrincipalSignImg(url);
      showSuccess(`${target === "teacher" ? "Class Teacher" : "Principal"} signature uploaded.`);
    };
    reader.readAsDataURL(file);
  };

  const handleExportCsv = () => {
    const header = [
      "SUBJECT",
      "T1 PT(5)",
      "T1 NB(2)",
      "T1 SE(3)",
      "T1 SA-1(40)",
      "T2 PT(5)",
      "T2 NB(2)",
      "T2 SE(3)",
      "T2 SA-2(40)",
      "GRAND TOTAL",
      "GRADE",
    ];
    const body = subjects.map((s, idx) => {
      const m = metrics.rows[idx];
      return [
        s.name,
        s.term1.pt,
        s.term1.nb,
        s.term1.se,
        s.term1.sa,
        s.term2.pt,
        s.term2.nb,
        s.term2.se,
        s.term2.sa,
        m?.grandTotal !== null ? fmtNum(m.grandTotal) : "",
        m?.grandGrade || "",
      ]
        .map((c) => `"${String(c).replace(/"/g, '""')}"`)
        .join(",");
    });
    const csv = [header.join(","), ...body].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${storageKey}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showSuccess("CBSE report CSV downloaded.");
  };

  const activeStuName = activeStudent ? getStudentName(activeStudent) : "Select Student";
  const activeStuClassLabel = activeStudent
    ? `Class ${getStudentClass(activeStudent)} · ${getStudentSection(activeStudent) || "—"}`
    : "No student loaded";

  return (
    <div className="space-y-4 pb-8">
      <style jsx global>{`
        .cbse-diamond-border {
          background-color: #f9f7f0;
          border: 2px solid #8a7f6a;
          box-shadow: inset 0 0 0 5px #f9f7f0, inset 0 0 0 6.5px #c7beaa;
          background-image:
            linear-gradient(45deg, rgba(138, 127, 106, 0.22) 25%, transparent 25%),
            linear-gradient(-45deg, rgba(138, 127, 106, 0.22) 25%, transparent 25%),
            linear-gradient(45deg, transparent 75%, rgba(138, 127, 106, 0.22) 75%),
            linear-gradient(-45deg, transparent 75%, rgba(138, 127, 106, 0.22) 75%);
          background-size: 16px 16px;
          background-position: 0 0, 0 8px, 8px -8px, -8px 0;
        }
        @media print {
          @page {
            size: A4 portrait;
            margin: 5mm;
          }
          body * {
            visibility: hidden;
          }
          .cbse-a4-print,
          .cbse-a4-print * {
            visibility: visible;
          }
          .cbse-a4-print {
            position: absolute;
            inset: 0;
            width: 100% !important;
            transform: none !important;
            margin: 0 !important;
            box-shadow: none !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>

      {/* TOP BAR */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-[#243456] dark:bg-[#111B30] print:hidden">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
              CBSE Report Studio
            </h1>
            <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[10px] font-extrabold text-[#92400E]">
              CBSE · 100M
            </span>
          </div>

          {/* Student Picker Pill */}
          <div className="relative" ref={pickerRef}>
            <button
              type="button"
              onClick={() => setPickerOpen((o) => !o)}
              className="no-btn-anim flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-left transition hover:border-blue-400 dark:border-[#2A3B5F] dark:bg-[#0D1628]"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-300 bg-white">
                {activeStudent?.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={activeStudent.photoUrl}
                    alt={activeStuName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User className="h-4 w-4 text-slate-400" />
                )}
              </div>
              <div className="min-w-0 pr-1 leading-tight">
                <p className="truncate text-[11px] font-extrabold uppercase text-slate-900 dark:text-white">
                  {activeStuName}
                  {activeStudent?.admissionNo ? ` · ${activeStudent.admissionNo}` : ""}
                </p>
                <p className="truncate text-[10px] font-bold text-blue-600 dark:text-sky-400">
                  {activeStuClassLabel}
                </p>
              </div>
              <ChevronDown
                className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform ${
                  pickerOpen ? "rotate-180 text-blue-600" : ""
                }`}
              />
            </button>

            {pickerOpen && (
              <div className="absolute left-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-[#2A3B5F] dark:bg-[#0F172A]">
                <div className="space-y-2 border-b border-slate-100 bg-slate-50 p-3 dark:border-[#243456] dark:bg-[#111B30]">
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={selectedClassName}
                      onChange={(e) => {
                        setSelectedClassName(e.target.value);
                        setSelectedSectionName("ALL");
                      }}
                      className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold outline-none dark:border-[#2A3B5F] dark:bg-[#0D1628]"
                    >
                      {classes.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    <select
                      value={selectedSectionName}
                      onChange={(e) => setSelectedSectionName(e.target.value)}
                      className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold outline-none dark:border-[#2A3B5F] dark:bg-[#0D1628]"
                    >
                      <option value="ALL">All Sections</option>
                      {availableSections.map((sec) => (
                        <option key={sec.id} value={sec.name}>
                          {sec.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                    <input
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      placeholder="Search student or adm no..."
                      className="w-full rounded-xl border border-slate-200 bg-white py-1.5 pl-8 pr-2.5 text-[11px] font-medium outline-none focus:border-blue-500 dark:border-[#2A3B5F] dark:bg-[#0D1628]"
                    />
                  </div>
                </div>
                <div className="max-h-64 overflow-y-auto p-1.5">
                  {loading ? (
                    <p className="py-4 text-center text-xs text-slate-400">Loading students...</p>
                  ) : filteredStudents.length === 0 ? (
                    <p className="py-4 text-center text-xs text-slate-400">No students found</p>
                  ) : (
                    filteredStudents.map((stu) => {
                      const active = stu.id === activeStudent?.id;
                      return (
                        <button
                          key={stu.id}
                          type="button"
                          onClick={() => {
                            setSelectedStudentId(stu.id);
                            setPickerOpen(false);
                          }}
                          className={`no-btn-anim flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition ${
                            active
                              ? "bg-blue-50 text-blue-800 dark:bg-blue-500/15 dark:text-blue-200"
                              : "hover:bg-slate-50 dark:hover:bg-slate-800"
                          }`}
                        >
                          <div className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-white">
                            {stu.photoUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={stu.photoUrl}
                                alt={getStudentName(stu)}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <User className="h-3.5 w-3.5 text-slate-400" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1 leading-tight">
                            <p className="truncate text-[11px] font-extrabold">
                              {getStudentName(stu)}
                            </p>
                            <p className="truncate text-[9.5px] font-semibold text-slate-500">
                              Adm: {stu.admissionNo || "—"} · {getStudentClass(stu)} -{" "}
                              {getStudentSection(stu)}
                            </p>
                          </div>
                          {active && <Check className="h-3.5 w-3.5 shrink-0 text-blue-600" />}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Top Controls */}
        <div className="flex items-center gap-2">
          <select
            value={sessionLabel}
            onChange={(e) => setSessionLabel(e.target.value)}
            className="h-[36px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-extrabold text-slate-800 outline-none dark:border-[#2A3B5F] dark:bg-[#0D1628] dark:text-slate-100"
          >
            {sessions.length === 0 ? (
              <option value={sessionLabel}>{sessionLabel}</option>
            ) : (
              sessions.map((ses) => (
                <option key={ses.id} value={ses.name}>
                  {ses.name}
                </option>
              ))
            )}
          </select>
          <button
            type="button"
            onClick={() => window.print()}
            title="Print Official A4 Report Card"
            className="no-btn-anim inline-flex h-[36px] w-[36px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#2A3B5F] dark:bg-[#0D1628] dark:text-slate-200"
          >
            <Printer className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            title="Export CSV"
            className="no-btn-anim inline-flex h-[36px] w-[36px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#2A3B5F] dark:bg-[#0D1628] dark:text-slate-200"
          >
            <Download className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={isFinalLocked}
            onClick={() => persistReport("Report card draft saved!")}
            title="Save Draft"
            className="no-btn-anim inline-flex h-[36px] w-[36px] items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm hover:bg-blue-700 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* SPLIT-SCREEN WORKSPACE */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12 items-start">
        {/* LEFT EDITOR PANEL (5/12) */}
        <div className="space-y-4 xl:col-span-5 print:hidden">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-[#243456] dark:bg-[#111B30]">
            {/* 3 Tabs */}
            <div className="grid grid-cols-3 border-b border-slate-200 bg-slate-50/50 px-2 pt-1.5 dark:border-[#243456] dark:bg-[#0D1628]/60">
              {[
                { key: "scholastic" as const, label: "Scholastic (100)" },
                { key: "co-scholastic" as const, label: "Co-Scholastic" },
                { key: "attendance" as const, label: "Attendance & Remarks" },
              ].map((tab) => {
                const active = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`no-btn-anim relative flex items-center justify-center whitespace-nowrap px-2 pb-2.5 pt-2 text-[11px] font-extrabold tracking-tight transition ${
                      active
                        ? "text-blue-600 dark:text-sky-400"
                        : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                    }`}
                  >
                    {tab.label}
                    {active && (
                      <span className="absolute bottom-0 left-3 right-3 h-[2.5px] rounded-full bg-blue-600 dark:bg-sky-400" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* TAB 1: SCHOLASTIC */}
            {activeTab === "scholastic" && (
              <div className="p-4 space-y-3">
                {/* Term Toggle Pill */}
                <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-[#0D1628]">
                  <button
                    type="button"
                    onClick={() => setActiveTerm("term1")}
                    className={`no-btn-anim rounded-lg py-2 text-xs font-extrabold transition ${
                      activeTerm === "term1"
                        ? "bg-blue-600 text-white shadow-sm"
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
                    }`}
                  >
                    Term - I
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTerm("term2")}
                    className={`no-btn-anim rounded-lg py-2 text-xs font-extrabold transition ${
                      activeTerm === "term2"
                        ? "bg-amber-600 text-white shadow-sm"
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
                    }`}
                  >
                    Term - II
                  </button>
                </div>

                {/* Column Header (matched 1:1 with subject row grid) */}
                <div className="grid grid-cols-[minmax(92px,1.4fr)_repeat(4,minmax(44px,1fr))_40px_38px] items-end gap-1.5 px-3 pt-1 text-[9.5px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  <span>Subject</span>
                  <span className="text-center leading-tight">
                    <span className="block text-slate-500 dark:text-slate-400">{activeLimits.pt.label}</span>
                    <span className="text-[8px] font-semibold">MM-{String(activeLimits.pt.max).padStart(2, "0")}</span>
                  </span>
                  <span className="text-center leading-tight">
                    <span className="block text-slate-500 dark:text-slate-400">{activeLimits.nb.label}</span>
                    <span className="text-[8px] font-semibold">MM-{String(activeLimits.nb.max).padStart(2, "0")}</span>
                  </span>
                  <span className="text-center leading-tight">
                    <span className="block text-slate-500 dark:text-slate-400">{activeLimits.se.label}</span>
                    <span className="text-[8px] font-semibold">MM-{String(activeLimits.se.max).padStart(2, "0")}</span>
                  </span>
                  <span className="text-center leading-tight">
                    <span className="block text-slate-500 dark:text-slate-400">{activeLimits.sa.label}</span>
                    <span className="text-[8px] font-semibold">MM-{String(activeLimits.sa.max).padStart(2, "0")}</span>
                  </span>
                  <span className="text-center text-slate-500 dark:text-slate-400">TOT</span>
                  <span className="text-center text-slate-500 dark:text-slate-400">GRD</span>
                </div>

                {/* Subject Rows */}
                <div className="space-y-2">
                  {subjects.map((sub, idx) => {
                    const tScores = sub[activeTerm];
                    const rowMetric = metrics.rows[idx];
                    const tot = activeTerm === "term1" ? rowMetric?.t1Total : rowMetric?.t2Total;
                    const grd = activeTerm === "term1" ? rowMetric?.t1Grade : rowMetric?.t2Grade;
                    const markInputCls =
                      "h-9 w-full rounded-lg border border-slate-200/90 bg-white text-center text-xs font-extrabold tabular-nums text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.03)] outline-none transition placeholder:text-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 disabled:bg-slate-100 disabled:text-slate-500 dark:border-[#2A3B5F] dark:bg-[#111B30] dark:text-white dark:placeholder:text-slate-600";

                    return (
                      <div
                        key={sub.id}
                        className="group grid grid-cols-[minmax(92px,1.4fr)_repeat(4,minmax(44px,1fr))_40px_38px] items-center gap-1.5 rounded-xl border border-slate-200/75 bg-slate-50/70 px-3 py-2 transition-colors hover:border-slate-300/90 hover:bg-white focus-within:border-blue-300 focus-within:bg-white dark:border-[#243456] dark:bg-[#0D1628] dark:hover:bg-[#131F38]"
                      >
                        <div className="min-w-0 pr-1">
                          <span
                            title={sub.name}
                            className="block truncate text-[11px] font-extrabold uppercase tracking-tight text-slate-800 dark:text-slate-100"
                          >
                            {sub.name}
                          </span>
                        </div>
                        <input
                          value={tScores.pt}
                          disabled={isFinalLocked}
                          onChange={(e) => handleScoreChange(sub.id, "pt", e.target.value, activeLimits.pt.max)}
                          placeholder="—"
                          className={markInputCls}
                        />
                        <input
                          value={tScores.nb}
                          disabled={isFinalLocked}
                          onChange={(e) => handleScoreChange(sub.id, "nb", e.target.value, activeLimits.nb.max)}
                          placeholder="—"
                          className={markInputCls}
                        />
                        <input
                          value={tScores.se}
                          disabled={isFinalLocked}
                          onChange={(e) => handleScoreChange(sub.id, "se", e.target.value, activeLimits.se.max)}
                          placeholder="—"
                          className={markInputCls}
                        />
                        <input
                          value={tScores.sa}
                          disabled={isFinalLocked}
                          onChange={(e) => handleScoreChange(sub.id, "sa", e.target.value, activeLimits.sa.max)}
                          placeholder="—"
                          className={markInputCls}
                        />
                        <span className="text-center text-xs font-extrabold tabular-nums text-slate-800 dark:text-slate-100">
                          {tot !== null ? fmtNum(tot) : "—"}
                        </span>
                        <div className="flex justify-center">
                          <span
                            className={`inline-flex h-6 min-w-[30px] items-center justify-center rounded-md px-1 text-[11px] font-extrabold ${
                              grd && grd !== "—"
                                ? "bg-blue-50 text-blue-700 dark:bg-sky-500/15 dark:text-sky-300"
                                : "text-slate-400 dark:text-slate-500"
                            }`}
                          >
                            {grd}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 2: CO-SCHOLASTIC (SYNCED FROM REPORT SETTING) */}
            {activeTab === "co-scholastic" && (
              <div className="p-4 space-y-3">
                <div>
                  <h2 className="text-xs font-extrabold text-slate-900 dark:text-white">
                    Co-Scholastic Areas &amp; Discipline
                  </h2>
                  <p className="text-[10.5px] font-medium text-slate-500">
                    CBSE 3-Point Scale: A (Outstanding) · B (Very Good) · C (Fair)
                  </p>
                </div>

                <div className="grid grid-cols-12 border-b border-slate-200 pb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:border-[#243456]">
                  <span className="col-span-6">Area</span>
                  <span className="col-span-3 text-center">Term I</span>
                  <span className="col-span-3 text-center">Term II</span>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-[#243456]">
                  {coScholastic.map((row) => (
                    <div key={row.id} className="grid grid-cols-12 items-center gap-2 py-2.5">
                      <div className="col-span-6 min-w-0 pr-1">
                        <span
                          title={row.area}
                          className="block truncate text-xs font-bold text-slate-800 dark:text-slate-100"
                        >
                          {row.area}
                        </span>
                      </div>
                      <div className="col-span-3">
                        <select
                          value={row.term1}
                          disabled={isFinalLocked}
                          onChange={(e) =>
                            setCoScholastic((prev) =>
                              prev.map((x) =>
                                x.id === row.id
                                  ? { ...x, term1: e.target.value as CoScholasticRow["term1"] }
                                  : x
                              )
                            )
                          }
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2 py-1.5 text-center text-xs font-extrabold outline-none focus:border-blue-500 disabled:opacity-60 dark:border-[#2A3B5F] dark:bg-[#0D1628]"
                        >
                          <option value="">—</option>
                          <option value="A">A</option>
                          <option value="B">B</option>
                          <option value="C">C</option>
                        </select>
                      </div>
                      <div className="col-span-3">
                        <select
                          value={row.term2}
                          disabled={isFinalLocked}
                          onChange={(e) =>
                            setCoScholastic((prev) =>
                              prev.map((x) =>
                                x.id === row.id
                                  ? { ...x, term2: e.target.value as CoScholasticRow["term2"] }
                                  : x
                              )
                            )
                          }
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2 py-1.5 text-center text-xs font-extrabold outline-none focus:border-blue-500 disabled:opacity-60 dark:border-[#2A3B5F] dark:bg-[#0D1628]"
                        >
                          <option value="">—</option>
                          <option value="A">A</option>
                          <option value="B">B</option>
                          <option value="C">C</option>
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: ATTENDANCE & REMARKS */}
            {activeTab === "attendance" && (
              <div className="p-4 space-y-3.5">
                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="mb-1 block text-[10.5px] font-bold text-slate-600 dark:text-slate-300">
                      Present Days
                    </label>
                    <input
                      value={presentDays}
                      disabled={isFinalLocked}
                      onChange={(e) => setPresentDays(e.target.value)}
                      placeholder="e.g. 190"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold outline-none focus:border-blue-500 dark:border-[#2A3B5F] dark:bg-[#0D1628]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10.5px] font-bold text-slate-600 dark:text-slate-300">
                      Total Days
                    </label>
                    <input
                      value={totalDays}
                      disabled={isFinalLocked}
                      onChange={(e) => setTotalDays(e.target.value)}
                      placeholder="e.g. 210"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold outline-none focus:border-blue-500 dark:border-[#2A3B5F] dark:bg-[#0D1628]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10.5px] font-bold text-slate-600 dark:text-slate-300">
                      Promoted To
                    </label>
                    <input
                      value={promotedTo}
                      disabled={isFinalLocked}
                      onChange={(e) => setPromotedTo(e.target.value)}
                      placeholder="e.g. II"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold outline-none focus:border-blue-500 dark:border-[#2A3B5F] dark:bg-[#0D1628]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[10.5px] font-bold text-slate-600 dark:text-slate-300">
                    Remarks
                  </label>
                  <textarea
                    rows={2}
                    value={remarks}
                    disabled={isFinalLocked}
                    onChange={(e) => setRemarks(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium outline-none focus:border-blue-500 dark:border-[#2A3B5F] dark:bg-[#0D1628]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[10.5px] font-bold text-slate-600 dark:text-slate-300">
                    Class Teacher Name (Signature Line)
                  </label>
                  <input
                    value={teacherSignText}
                    disabled={isFinalLocked}
                    onChange={(e) => setTeacherSignText(e.target.value)}
                    placeholder="e.g. Class Teacher Name"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold outline-none focus:border-blue-500 dark:border-[#2A3B5F] dark:bg-[#0D1628]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-2.5 text-center dark:border-[#2A3B5F] dark:bg-[#0D1628]">
                    <input
                      ref={teacherFileRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleUploadSig(e.target.files?.[0], "teacher")}
                    />
                    {teacherSignImg ? (
                      <div className="relative flex justify-center">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={teacherSignImg} alt="Teacher Sign" className="h-8 object-contain" />
                        <button
                          type="button"
                          onClick={() => setTeacherSignImg(null)}
                          className="no-btn-anim absolute -right-1 -top-1 rounded-full bg-rose-500 p-0.5 text-white"
                        >
                          <X className="h-2.5 w-2.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isFinalLocked}
                        onClick={() => teacherFileRef.current?.click()}
                        className="no-btn-anim inline-flex items-center gap-1.5 text-[11px] font-bold text-blue-600"
                      >
                        <Upload className="h-3.5 w-3.5" /> Teacher Sign
                      </button>
                    )}
                  </div>

                  <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-2.5 text-center dark:border-[#2A3B5F] dark:bg-[#0D1628]">
                    <input
                      ref={principalFileRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleUploadSig(e.target.files?.[0], "principal")}
                    />
                    {principalSignImg ? (
                      <div className="relative flex justify-center">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={principalSignImg} alt="Principal Sign" className="h-8 object-contain" />
                        <button
                          type="button"
                          onClick={() => setPrincipalSignImg(null)}
                          className="no-btn-anim absolute -right-1 -top-1 rounded-full bg-rose-500 p-0.5 text-white"
                        >
                          <X className="h-2.5 w-2.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isFinalLocked}
                        onClick={() => principalFileRef.current?.click()}
                        className="no-btn-anim inline-flex items-center gap-1.5 text-[11px] font-bold text-blue-600"
                      >
                        <Upload className="h-3.5 w-3.5" /> Principal Sign
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* LIVE CIRCULAR KPI CARD */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#243456] dark:bg-[#111B30] space-y-4">
            <div className="grid grid-cols-3 gap-2">
              <RingGauge
                percent={metrics.grandMax > 0 ? (metrics.grandObtained / metrics.grandMax) * 100 : 0}
                color="#2563EB"
                trackColor="#E2E8F0"
                label="Total Score"
                centerTop={metrics.grandMax > 0 ? fmtNum(metrics.grandObtained) : "0"}
                centerSub={`/${metrics.grandMax || subjects.length * 50}`}
              />
              <RingGauge
                percent={metrics.overallPct}
                color="#F59E0B"
                trackColor="#FEF3C7"
                label="Percent · Grd"
                centerTop={`${Math.round(metrics.overallPct)}%`}
                centerSub={metrics.overallGrade}
              />
              <RingGauge
                percent={metrics.grandMax > 0 ? 100 : 0}
                color={metrics.grandMax === 0 ? "#CBD5E1" : metrics.isPass ? "#10B981" : "#EF4444"}
                trackColor="#E2E8F0"
                label="Result"
                centerTop={metrics.grandMax === 0 ? "—" : metrics.isPass ? "PASS" : "FAIL"}
                centerSub="RESULT"
              />
            </div>

            {/* Dual Progress Bars */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="mb-1 flex items-center justify-between text-[10px] font-bold">
                  <span className="text-slate-700 dark:text-slate-200">
                    Term - I {metrics.t1Filled === metrics.totalPossibleFields && metrics.totalPossibleFields > 0 ? "✓" : ""}
                  </span>
                  <span className="text-slate-500">
                    {metrics.t1Filled}/{metrics.totalPossibleFields}
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all"
                    style={{
                      width: `${
                        metrics.totalPossibleFields > 0
                          ? (metrics.t1Filled / metrics.totalPossibleFields) * 100
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>
              <div>
                <div className="mb-1 flex items-center justify-between text-[10px] font-bold">
                  <span className="text-slate-700 dark:text-slate-200">
                    Term - II {metrics.t2Filled === metrics.totalPossibleFields && metrics.totalPossibleFields > 0 ? "✓" : ""}
                  </span>
                  <span className="text-slate-500">
                    {metrics.t2Filled}/{metrics.totalPossibleFields}
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all"
                    style={{
                      width: `${
                        metrics.totalPossibleFields > 0
                          ? (metrics.t2Filled / metrics.totalPossibleFields) * 100
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Save Draft + Final Submit / Lock */}
            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                disabled={isFinalLocked}
                onClick={() => persistReport("Draft saved!")}
                className="no-btn-anim inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-extrabold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-[#2A3B5F] dark:bg-[#0D1628] dark:text-slate-200"
              >
                <Save className="h-3.5 w-3.5" /> Save Draft
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = !isFinalLocked;
                  setIsFinalLocked(next);
                  persistReport(
                    next ? "Report card locked & submitted!" : "Report card unlocked for editing.",
                    next
                  );
                }}
                className={`no-btn-anim flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
                  isFinalLocked
                    ? "bg-amber-100 text-amber-800 border border-amber-300 hover:bg-amber-200"
                    : "bg-slate-100 text-slate-600 hover:bg-blue-600 hover:text-white dark:bg-[#0D1628] dark:text-slate-300"
                }`}
              >
                {isFinalLocked ? (
                  <>
                    <Unlock className="h-3.5 w-3.5" /> Locked · Click to Unlock
                  </>
                ) : (
                  <>
                    <Lock className="h-3.5 w-3.5" /> Final Submit ({metrics.completionPct}%)
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: CBSE OFFICIAL A4 PREVIEW (7/12) */}
        <div className="xl:col-span-7 space-y-2.5">
          {/* Preview Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2 shadow-sm dark:border-[#243456] dark:bg-[#111B30] print:hidden">
            <div className="flex items-center gap-2 text-xs">
              <span className="h-2 w-2 rounded-full bg-cyan-500" />
              <span className="font-extrabold text-slate-800 dark:text-slate-100">
                CBSE Official Preview
              </span>
              <span className="text-[10.5px] font-medium text-slate-400">
                A4 Standard CBSE Layout
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(60, z - 10))}
                className="no-btn-anim inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-50 dark:border-[#2A3B5F]"
                aria-label="Zoom out"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <select
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="h-7 rounded-lg border border-slate-200 bg-slate-50 px-2 text-[11px] font-bold outline-none dark:border-[#2A3B5F] dark:bg-[#0D1628]"
              >
                <option value={70}>Fit (70%)</option>
                <option value={80}>Fit (80%)</option>
                <option value={90}>Fit (90%)</option>
                <option value={100}>100%</option>
              </select>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(110, z + 10))}
                className="no-btn-anim inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-50 dark:border-[#2A3B5F]"
                aria-label="Zoom in"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* A4 CERTIFICATE CANVAS */}
          <div className="overflow-auto rounded-2xl bg-slate-100/70 p-3 dark:bg-[#0A1120] print:bg-transparent print:p-0">
            <div
              className="cbse-a4-print cbse-diamond-border mx-auto w-full max-w-[760px] origin-top rounded-sm p-3.5 text-slate-900 shadow-lg transition-transform"
              style={{ transform: `scale(${zoom / 100})` }}
            >
              <div className="bg-[#FDFBF6] px-6 py-5 border border-[#C7BEAA] space-y-3.5">
                {/* School Header */}
                <div className="flex items-center justify-between gap-4 border-b border-[#D8D0BE] pb-3">
                  <div className="shrink-0">
                    {displayLogo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={displayLogo}
                        alt={displaySchoolName}
                        className="h-14 w-14 object-contain"
                      />
                    ) : (
                      <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#0B1E47] text-sm font-extrabold text-white">
                        {displaySchoolName.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1 text-center leading-snug">
                    <h2 className="text-[19px] font-extrabold uppercase tracking-wide text-[#0B2239]">
                      {displaySchoolName}
                    </h2>
                    {displayAddress && (
                      <p className="text-[9.5px] font-bold uppercase tracking-wide text-slate-700">
                        {displayAddress}
                      </p>
                    )}
                    <p className="text-[8.5px] font-semibold uppercase tracking-wide text-slate-600">
                      {[displayAffLine, displayPhoneEmailLine].filter(Boolean).join(" | ")}
                    </p>
                  </div>
                  <div className="w-10 shrink-0" />
                </div>

                {/* Ornate Title */}
                <div className="text-center leading-tight">
                  <p className="font-serif text-[23px] font-bold tracking-tight text-[#123A58]">
                    <span className="text-[#B88933] mr-1.5 text-base">❧</span>
                    {displayHeading}
                    <span className="text-[#B88933] ml-1.5 text-base">❧</span>
                  </p>
                  <p className="mt-0.5 text-[9.5px] font-extrabold uppercase tracking-widest text-[#0B2239]">
                    ACADEMIC SESSION : {displaySession}
                  </p>
                </div>

                {/* Student Info Rounded Box + Shield Photo */}
                <div className="flex items-center justify-between gap-4 rounded-xl border border-[#B89F72] bg-white/80 px-4 py-3">
                  <div className="min-w-0 flex-1 space-y-1 text-[10px] font-semibold text-slate-800">
                    <p>
                      <span className="font-extrabold text-[#0B2239]">STUDENT&apos;S NAME : </span>
                      <span className="font-extrabold uppercase">{activeStuName}</span>
                    </p>
                    <p>
                      <span className="font-extrabold text-[#0B2239]">Grade &amp; Section : </span>
                      {activeStudent
                        ? `Class ${getStudentClass(activeStudent)} - ${getStudentSection(activeStudent) || "—"}`
                        : "—"}
                    </p>
                    <p>
                      <span className="font-extrabold text-[#0B2239]">Date of Birth : </span>
                      {formatDob(activeStudent?.dateOfBirth)}
                    </p>
                    <p>
                      <span className="font-extrabold text-[#0B2239]">Mother&apos;s Name : </span>
                      <span className="font-bold uppercase">{activeStudent?.motherName || "—"}</span>
                    </p>
                    <p>
                      <span className="font-extrabold text-[#0B2239]">Father&apos;s Name : </span>
                      <span className="font-bold uppercase">{activeStudent?.fatherName || "—"}</span>
                    </p>
                    <p>
                      <span className="font-extrabold text-[#0B2239]">Admission No. : </span>
                      <span className="font-extrabold">{activeStudent?.admissionNo || "—"}</span>
                    </p>
                    <p>
                      <span className="font-extrabold text-[#0B2239]">House : </span>
                      {activeStudent?.houseName || "—"}
                    </p>
                  </div>

                  <div className="flex flex-col items-center shrink-0">
                    <div
                      className="flex h-[84px] w-[72px] items-center justify-center overflow-hidden border-[2.5px] border-[#1B3A57] bg-slate-100 shadow-sm"
                      style={{
                        borderRadius: "8px 8px 34px 34px",
                      }}
                    >
                      {activeStudent?.photoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={activeStudent.photoUrl}
                          alt={activeStuName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <User className="h-9 w-9 text-slate-300" />
                      )}
                    </div>
                    <span className="mt-1 text-[7.5px] font-extrabold uppercase tracking-wide text-[#0B2239]">
                      Student Photo
                    </span>
                  </div>
                </div>

                {/* SCHOLASTIC REPORT TABLE */}
                <div className="overflow-hidden border border-[#1B3A57]">
                  <div className="bg-[#16364D] py-1.5 text-center text-[10.5px] font-extrabold uppercase tracking-widest text-white">
                    {displayBanner}
                  </div>
                  <table className="w-full border-collapse text-center text-[9px]">
                    <thead>
                      <tr className="text-white font-extrabold uppercase">
                        <th
                          rowSpan={3}
                          className="w-[22%] border border-[#3B5970] bg-[#16364D] px-2 py-1"
                        >
                          SUBJECT
                        </th>
                        <th
                          colSpan={4}
                          className="border border-[#3B5970] bg-[#1B4965] px-1 py-1"
                        >
                          TERM-I
                        </th>
                        <th
                          colSpan={4}
                          className="border border-[#B08941] bg-[#8A6118] px-1 py-1"
                        >
                          TERM-II
                        </th>
                        <th
                          rowSpan={3}
                          className="w-[9%] border border-[#3B5970] bg-[#16364D] px-1 py-1 leading-tight"
                        >
                          GRAND<br />TOTAL<br />{metrics.grandMax || subjects.length * 50}
                        </th>
                        <th
                          rowSpan={3}
                          className="w-[8%] border border-[#3B5970] bg-[#16364D] px-1 py-1"
                        >
                          GRADE
                        </th>
                      </tr>
                      <tr className="text-[8px] font-extrabold uppercase text-white">
                        <th
                          colSpan={3}
                          className="border border-[#3B5970] bg-[#1E5271] py-0.5"
                        >
                          INTERNAL ASSESSMENT
                        </th>
                        <th
                          rowSpan={2}
                          className="border border-[#3B5970] bg-[#F4F7FA] px-1 text-[#0B2239]"
                        >
                          {term1Limits.sa.label}<br />MM-{String(term1Limits.sa.max).padStart(2, "0")}
                        </th>
                        <th
                          colSpan={3}
                          className="border border-[#B08941] bg-[#A07222] py-0.5"
                        >
                          INTERNAL ASSESSMENT
                        </th>
                        <th
                          rowSpan={2}
                          className="border border-[#B08941] bg-[#FCF6E8] px-1 text-[#5C3D0C]"
                        >
                          {term2Limits.sa.label}<br />MM-{String(term2Limits.sa.max).padStart(2, "0")}
                        </th>
                      </tr>
                      <tr className="text-[7.5px] font-extrabold text-[#0B2239]">
                        <th className="border border-[#B8CBD9] bg-[#F4F7FA] py-0.5">{term1Limits.pt.label}<br />MM-{String(term1Limits.pt.max).padStart(2, "0")}</th>
                        <th className="border border-[#B8CBD9] bg-[#F4F7FA] py-0.5">{term1Limits.nb.label}<br />MM-{String(term1Limits.nb.max).padStart(2, "0")}</th>
                        <th className="border border-[#B8CBD9] bg-[#F4F7FA] py-0.5">{term1Limits.se.label}<br />MM-{String(term1Limits.se.max).padStart(2, "0")}</th>
                        <th className="border border-[#D9C7A3] bg-[#FCF6E8] py-0.5">{term2Limits.pt.label}<br />MM-{String(term2Limits.pt.max).padStart(2, "0")}</th>
                        <th className="border border-[#D9C7A3] bg-[#FCF6E8] py-0.5">{term2Limits.nb.label}<br />MM-{String(term2Limits.nb.max).padStart(2, "0")}</th>
                        <th className="border border-[#D9C7A3] bg-[#FCF6E8] py-0.5">{term2Limits.se.label}<br />MM-{String(term2Limits.se.max).padStart(2, "0")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {subjects.map((sub, idx) => {
                        const m = metrics.rows[idx];
                        return (
                          <tr key={sub.id} className={idx % 2 === 1 ? "bg-[#F8F5EE]" : "bg-white"}>
                            <td className="border border-[#8FA8BC] px-2 py-1 text-left font-extrabold uppercase text-[#0B2239]">
                              {sub.name}
                            </td>
                            <td className="border border-[#8FA8BC] py-1 font-semibold">{sub.term1.pt || ""}</td>
                            <td className="border border-[#8FA8BC] py-1 font-semibold">{sub.term1.nb || ""}</td>
                            <td className="border border-[#8FA8BC] py-1 font-semibold">{sub.term1.se || ""}</td>
                            <td className="border border-[#8FA8BC] py-1 font-semibold">{sub.term1.sa || ""}</td>
                            <td className="border border-[#D1C1A3] py-1 font-semibold">{sub.term2.pt || ""}</td>
                            <td className="border border-[#D1C1A3] py-1 font-semibold">{sub.term2.nb || ""}</td>
                            <td className="border border-[#D1C1A3] py-1 font-semibold">{sub.term2.se || ""}</td>
                            <td className="border border-[#D1C1A3] py-1 font-semibold">{sub.term2.sa || ""}</td>
                            <td className="border border-[#8FA8BC] py-1 font-extrabold text-[#0B2239]">
                              {m?.grandTotal !== null ? fmtNum(m.grandTotal) : ""}
                            </td>
                            <td className="border border-[#8FA8BC] py-1 font-extrabold text-[#0B2239]">
                              {m?.grandGrade !== "—" ? m.grandGrade : ""}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* LOWER 2-COLUMN SECTION: Co-Scholastic + Summary (Left) | Grading Scale (Right) */}
                <div className="grid grid-cols-12 gap-3.5 items-start">
                  {/* Left 7/12 */}
                  <div className="col-span-7 space-y-2.5">
                    <table className="w-full border-collapse border border-[#1B3A57] text-[8.5px]">
                      <thead>
                        <tr className="bg-[#16364D] font-extrabold uppercase text-white">
                          <th className="border border-[#3B5970] px-2 py-1 text-left">
                            INDICATOR NAME
                          </th>
                          <th className="w-14 border border-[#3B5970] py-1 text-center">TERM-I</th>
                          <th className="w-14 border border-[#3B5970] py-1 text-center">TERM-II</th>
                        </tr>
                      </thead>
                      <tbody>
                        {coScholastic.map((co, idx) => (
                          <tr key={co.id} className={idx % 2 === 1 ? "bg-[#F8F5EE]" : "bg-white"}>
                            <td className="border border-[#8FA8BC] px-2 py-1 font-extrabold uppercase text-[#0B2239]">
                              {co.area}
                            </td>
                            <td className="border border-[#8FA8BC] py-1 text-center font-extrabold">
                              {co.term1}
                            </td>
                            <td className="border border-[#8FA8BC] py-1 text-center font-extrabold">
                              {co.term2}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {/* Gold Max / Obtained / Percentage Box */}
                    <table className="w-full border-collapse border border-[#B89F72] text-center text-[9px]">
                      <thead>
                        <tr className="bg-[#F6EEDB] font-extrabold text-[#7A5414]">
                          <th className="border border-[#C8B288] py-1">Max. Marks</th>
                          <th className="border border-[#C8B288] py-1">Marks Obtained</th>
                          <th className="border border-[#C8B288] py-1">Percentage</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="bg-white font-extrabold text-[#0B2239]">
                          <td className="border border-[#C8B288] py-1.5">
                            {metrics.grandMax || subjects.length * 50}
                          </td>
                          <td className="border border-[#C8B288] py-1.5">
                            {metrics.grandMax > 0 ? fmtNum(metrics.grandObtained) : "—"}
                          </td>
                          <td className="border border-[#C8B288] py-1.5">
                            {metrics.grandMax > 0 ? `${metrics.overallPct.toFixed(1)}%` : "—"}
                          </td>
                        </tr>
                      </tbody>
                    </table>

                    <div className="space-y-1 text-[9px] font-extrabold text-[#0B2239]">
                      <p>
                        ATTENDANCE :{" "}
                        <span className="inline-block min-w-[28px] border-b border-slate-500 text-center">
                          {presentDays}
                        </span>{" "}
                        /{" "}
                        <span className="inline-block min-w-[28px] border-b border-slate-500 text-center">
                          {totalDays}
                        </span>
                      </p>
                      <p className="pt-0.5">REMARKS :</p>
                      <div className="min-h-[42px] rounded-md border border-dashed border-slate-400 bg-white/70 px-2.5 py-1.5 text-[8.5px] font-semibold text-slate-700">
                        {remarks}
                      </div>
                    </div>
                  </div>

                  {/* Right 5/12 */}
                  <div className="col-span-5 space-y-2.5">
                    <div className="text-center text-[10px] font-extrabold text-[#0B2239]">
                      Grading Scale
                    </div>
                    <table className="w-full border-collapse border border-[#1B3A57] text-center text-[8px]">
                      <thead>
                        <tr className="bg-[#16364D] font-extrabold text-white">
                          <th className="border border-[#3B5970] py-1">Marks Range</th>
                          <th className="border border-[#3B5970] py-1">Grade</th>
                          <th className="border border-[#3B5970] py-1">Descriptor</th>
                        </tr>
                      </thead>
                      <tbody>
                        {GRADING_SCALE.map((g, idx) => (
                          <tr key={g.grade} className={idx % 2 === 1 ? "bg-[#F8F5EE]" : "bg-white"}>
                            <td className="border border-[#8FA8BC] py-0.5 font-semibold">{g.range}</td>
                            <td className="border border-[#8FA8BC] py-0.5 font-extrabold text-[#0B2239]">
                              {g.grade}
                            </td>
                            <td className="border border-[#8FA8BC] py-0.5 font-medium">{g.desc}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    <div className="pt-1 text-center">
                      <p className="font-serif text-[20px] italic font-bold text-[#123A58] leading-tight">
                        {displayCelebration}
                      </p>
                      <p className="mt-1 text-[9px] font-extrabold text-[#0B2239]">
                        Promoted To :{" "}
                        <span className="inline-block min-w-[70px] border-b border-slate-700 px-2 text-center">
                          {promotedTo}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* SIGNATURES FOOTER */}
                <div className="flex items-end justify-between px-4 pt-6">
                  <div className="flex flex-col items-center">
                    {teacherSignImg ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={teacherSignImg}
                        alt="Class Teacher"
                        className="mb-1 h-9 object-contain"
                      />
                    ) : teacherSignText ? (
                      <span className="mb-1 font-serif text-base italic text-[#0B2239]">
                        {teacherSignText}
                      </span>
                    ) : (
                      <div className="h-9" />
                    )}
                    <div className="w-32 border-t border-dotted border-slate-600 pt-1 text-center text-[8.5px] font-extrabold uppercase text-[#0B2239]">
                      {displayLeftSign}
                    </div>
                  </div>

                  <div className="flex flex-col items-center">
                    {principalSignImg ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={principalSignImg}
                        alt="Principal"
                        className="mb-1 h-9 object-contain"
                      />
                    ) : (
                      <div className="h-9" />
                    )}
                    <div className="w-32 border-t border-dotted border-slate-600 pt-1 text-center text-[8.5px] font-extrabold uppercase text-[#0B2239]">
                      {displayRightSign}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
