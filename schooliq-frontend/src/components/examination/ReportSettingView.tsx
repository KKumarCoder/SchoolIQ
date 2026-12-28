"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Award,
  BookOpen,
  Check,
  FileText,
  Lock,
  Pencil,
  Plus,
  Save,
  SlidersHorizontal,
  Trash2,
  Unlock,
  Upload,
  X,
} from "lucide-react";
import { getActiveAuthSession } from "@/services/masterAdminStore";
import { useToast } from "@/components/ui/Toast";
import {
  CbseReportConfig,
  ClassMarksRule,
  DEFAULT_CBSE_REPORT_CONFIG,
  getSubjectProfileKey,
  loadCbseReportConfig,
  saveCbseReportConfig,
} from "@/lib/cbseReportConfig";

type SchoolSection = { id: string; name: string };
type SchoolClass = { id: string; name: string; sections?: SchoolSection[] };
type TabKey = "branding" | "subjects" | "co-scholastic" | "rules";

export const ReportSettingView: React.FC = () => {
  const { success: showSuccess } = useToast();

  const [schoolCode, setSchoolCode] = useState("SCHOOL");
  const [sessionLabel, setSessionLabel] = useState("2026-27");
  const [activeTab, setActiveTab] = useState<TabKey>("branding");
  const [config, setConfig] = useState<CbseReportConfig>(DEFAULT_CBSE_REPORT_CONFIG);

  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [selectedClassName, setSelectedClassName] = useState("");
  const [selectedSectionName, setSelectedSectionName] = useState("ALL");
  const [newSubjectInput, setNewSubjectInput] = useState("");
  const [editingSubjectIdx, setEditingSubjectIdx] = useState<number | null>(null);
  const [editingSubjectVal, setEditingSubjectVal] = useState("");
  const [newIndicator, setNewIndicator] = useState("");
  const [editingIndicatorIdx, setEditingIndicatorIdx] = useState<number | null>(null);
  const [editingIndicatorVal, setEditingIndicatorVal] = useState("");
  const logoFileRef = useRef<HTMLInputElement | null>(null);

  // Hydrate tenant branding + saved CBSE Report Config + real DB classes
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const s = getActiveAuthSession();
      const code = s?.tenant?.schoolCode || "SCHOOL";
      setSchoolCode(code);
      const saved = loadCbseReportConfig(code);
      const tenantAny = s?.tenant as
        | {
            name?: string;
            city?: string;
            state?: string;
            affiliationNo?: string;
            contactPhone?: string;
            contactEmail?: string;
            branding?: { logoUrl?: string };
          }
        | undefined;
      setConfig({
        ...saved,
        schoolName: saved.schoolName || tenantAny?.name || "",
        addressLine:
          saved.addressLine || [tenantAny?.city, tenantAny?.state].filter(Boolean).join(", "),
        affiliationLine:
          saved.affiliationLine ||
          (tenantAny?.affiliationNo
            ? `AFFILIATED TO C.B.S.E. | AFFILIATION NO. : ${tenantAny.affiliationNo}`
            : ""),
        phoneEmailLine:
          saved.phoneEmailLine ||
          [
            tenantAny?.contactPhone ? `PH.NO. : ${tenantAny.contactPhone}` : "",
            tenantAny?.contactEmail ? `EMAIL : ${tenantAny.contactEmail}` : "",
          ]
            .filter(Boolean)
            .join(" | "),
        logoUrl: saved.logoUrl || tenantAny?.branding?.logoUrl || "",
      });
    });

    fetch("/api/examinations/context", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((ctx) => {
        if (ctx?.school) {
          setConfig((prev) => ({
            ...prev,
            schoolName: prev.schoolName || ctx.school.name || "",
            logoUrl: prev.logoUrl || ctx.school.logoUrl || "",
            addressLine:
              prev.addressLine ||
              [ctx.school.address, ctx.school.city, ctx.school.state].filter(Boolean).join(", "),
          }));
        }
        const sList = Array.isArray(ctx?.academicSessions) ? ctx.academicSessions : [];
        const curr = sList.find((x: { isCurrent?: boolean }) => x.isCurrent) || sList[0];
        if (curr?.name) setSessionLabel(curr.name);

        const rawClasses: SchoolClass[] = Array.isArray(ctx?.classes) ? ctx.classes : [];
        const merged = new Map<string, SchoolClass>();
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
        const list = Array.from(merged.values());
        setClasses(list);
        if (list.length > 0) {
          setSelectedClassName(list[0].name);
        }
      })
      .catch(() => {
        // Keep usable offline
      });

    return () => cancelAnimationFrame(raf);
  }, []);

  const selectedClass = useMemo(
    () =>
      classes.find((c) => c.name.toLowerCase() === selectedClassName.toLowerCase()) || null,
    [classes, selectedClassName]
  );

  const availableSections = useMemo(() => selectedClass?.sections || [], [selectedClass]);

  const currentProfileKey = useMemo(
    () => getSubjectProfileKey(selectedClassName, selectedSectionName),
    [selectedClassName, selectedSectionName]
  );

  const currentSubjectsList = useMemo(() => {
    const exact = config.classSubjectProfiles[currentProfileKey];
    if (Array.isArray(exact) && exact.length > 0) return exact;
    const fallbackAll =
      config.classSubjectProfiles[getSubjectProfileKey(selectedClassName, "ALL")];
    if (Array.isArray(fallbackAll) && fallbackAll.length > 0) return fallbackAll;
    return ["ENGLISH", "HINDI", "MATHEMATICS"];
  }, [config.classSubjectProfiles, currentProfileKey, selectedClassName]);

  const handleSave = () => {
    saveCbseReportConfig(schoolCode, config);
    showSuccess("Configuration saved & synced in real time to CBSE Report Studio!");
  };

  const handleUploadLogo = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const url = typeof reader.result === "string" ? reader.result : "";
      setConfig((prev) => ({ ...prev, logoUrl: url }));
      showSuccess("School logo uploaded. Click Save Configuration to sync.");
    };
    reader.readAsDataURL(file);
  };

  const isCurrentProfileLocked = Boolean(
    config.lockedSubjectProfiles?.[currentProfileKey]
  );

  const updateCurrentSubjects = (nextList: string[]) => {
    setConfig((prev) => ({
      ...prev,
      classSubjectProfiles: {
        ...prev.classSubjectProfiles,
        [currentProfileKey]: nextList,
      },
    }));
  };

  const handleAddSubjectItem = () => {
    if (isCurrentProfileLocked) return;
    const clean = newSubjectInput.trim().toUpperCase();
    if (!clean) return;
    if (currentSubjectsList.some((s) => s.toUpperCase() === clean)) {
      setNewSubjectInput("");
      return;
    }
    updateCurrentSubjects([...currentSubjectsList, clean]);
    setNewSubjectInput("");
  };

  const handleSaveRenameSubject = (idx: number) => {
    if (isCurrentProfileLocked) return;
    const clean = editingSubjectVal.trim().toUpperCase();
    if (!clean) {
      setEditingSubjectIdx(null);
      return;
    }
    const next = [...currentSubjectsList];
    next[idx] = clean;
    updateCurrentSubjects(next);
    setEditingSubjectIdx(null);
    setEditingSubjectVal("");
  };

  const handleDeleteSubjectItem = (idx: number) => {
    if (isCurrentProfileLocked || currentSubjectsList.length <= 1) return;
    updateCurrentSubjects(currentSubjectsList.filter((_, i) => i !== idx));
    if (editingSubjectIdx === idx) {
      setEditingSubjectIdx(null);
      setEditingSubjectVal("");
    }
  };

  const handleToggleProfileLock = () => {
    const nextLocked = !isCurrentProfileLocked;
    setEditingSubjectIdx(null);
    setEditingSubjectVal("");
    const nextConfig: CbseReportConfig = {
      ...config,
      lockedSubjectProfiles: {
        ...(config.lockedSubjectProfiles || {}),
        [currentProfileKey]: nextLocked,
      },
    };
    setConfig(nextConfig);
    saveCbseReportConfig(schoolCode, nextConfig);
    showSuccess(
      `${selectedClassName} (${selectedSectionName === "ALL" ? "All Sections" : selectedSectionName}) subjects ${
        nextLocked ? "locked" : "unlocked"
      }.`
    );
  };

  const handleCopySubjectsToAll = () => {
    const nextProfiles: Record<string, string[]> = { ...config.classSubjectProfiles };
    for (const c of classes) {
      nextProfiles[getSubjectProfileKey(c.name, "ALL")] = [...currentSubjectsList];
    }
    setConfig((prev) => ({ ...prev, classSubjectProfiles: nextProfiles }));
    showSuccess(`Copied ${currentSubjectsList.length} subjects to all ${classes.length} classes.`);
  };

  const handleAddIndicator = () => {
    const clean = newIndicator.trim();
    if (!clean) return;
    setConfig((prev) => ({
      ...prev,
      coScholasticIndicators: [...prev.coScholasticIndicators, clean],
    }));
    setNewIndicator("");
  };

  const handleAddRule = () => {
    const newRule: ClassMarksRule = {
      id: `rule-${Date.now()}`,
      name: `Custom Rule #${config.classRules.length + 1}`,
      classes: [],
      ptMax: 10,
      nbMax: 5,
      seMax: 5,
      saMax: 80,
    };
    setConfig((prev) => ({ ...prev, classRules: [...prev.classRules, newRule] }));
  };

  const term1Total =
    config.term1Components.pt.max +
    config.term1Components.nb.max +
    config.term1Components.se.max +
    config.term1Components.sa.max;
  const term2Total =
    config.term2Components.pt.max +
    config.term2Components.nb.max +
    config.term2Components.se.max +
    config.term2Components.sa.max;

  const TAB_CARDS: Array<{
    key: TabKey;
    title: string;
    sub: string;
    icon: React.FC<{ className?: string }>;
  }> = [
    { key: "branding", title: "School Header, Logo & Text", sub: "Branding, titles & signatures", icon: FileText },
    { key: "subjects", title: "Class Subject Profiles", sub: "Subjects mapped per class", icon: BookOpen },
    { key: "co-scholastic", title: "Co-Scholastic Indicators", sub: "Term-wise activity areas", icon: Award },
    { key: "rules", title: "Exam Marks & Class Rules", sub: "PT / NB / SE / SA limits", icon: SlidersHorizontal },
  ];

  return (
    <div className="space-y-5 pb-10">
      {/* 4 TAB CARDS */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {TAB_CARDS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setActiveTab(t.key)}
              className={`no-btn-anim flex items-center gap-3 rounded-2xl border p-3.5 text-left transition ${
                active
                  ? "border-[#0B3B5B] bg-[#EEF5F8] shadow-sm dark:border-sky-500/50 dark:bg-sky-500/10"
                  : "border-slate-200 bg-white hover:border-slate-300 dark:border-[#243456] dark:bg-[#111B30]"
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition ${
                  active
                    ? "bg-[#0B3B5B] text-white"
                    : "bg-slate-100 text-slate-600 dark:bg-[#0D1628] dark:text-slate-300"
                }`}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0 leading-tight">
                <p className="truncate text-xs font-extrabold text-slate-900 dark:text-white">
                  {t.title}
                </p>
                <p className="truncate text-[10.5px] font-medium text-slate-500 dark:text-slate-400">
                  {t.sub}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* TAB 1: SCHOOL HEADER, LOGO & TEXT */}
      {activeTab === "branding" && (
        <div className="space-y-4">
          {/* Logo Upload Card */}
          <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#243456] dark:bg-[#111B30]">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 dark:border-[#2A3B5F] dark:bg-[#0D1628]">
              {config.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={config.logoUrl} alt="School Logo" className="h-full w-full object-contain p-1" />
              ) : (
                <span className="text-sm font-extrabold text-slate-400">
                  {(config.schoolName || "SC").slice(0, 2).toUpperCase()}
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1 space-y-1.5">
              <label className="block text-xs font-extrabold text-slate-800 dark:text-slate-100">
                School Crest / Logo URL or Upload
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  value={config.logoUrl}
                  onChange={(e) => setConfig((prev) => ({ ...prev, logoUrl: e.target.value }))}
                  placeholder="https://... or upload logo image"
                  className="min-w-[220px] flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium outline-none focus:border-blue-500 dark:border-[#2A3B5F] dark:bg-[#0D1628]"
                />
                <input
                  ref={logoFileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleUploadLogo(e.target.files?.[0])}
                />
                <button
                  type="button"
                  onClick={() => logoFileRef.current?.click()}
                  className="no-btn-anim inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-50 dark:border-[#2A3B5F] dark:bg-[#0D1628] dark:text-slate-200"
                >
                  <Upload className="h-3.5 w-3.5" /> Upload Logo
                </button>
              </div>
              <p className="text-[10.5px] font-medium text-slate-400">
                Recommended: Square PNG or JPG crest logo with transparent or light background.
              </p>
            </div>
          </div>

          {/* Header & Certificate Text Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#243456] dark:bg-[#111B30] space-y-4">
            <div>
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Header &amp; Certificate Text
              </h2>
              <p className="text-[11px] font-medium text-slate-500">
                Displayed directly on the Annual Progress Report card
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "School Name", key: "schoolName" as const, ph: "School Name" },
                { label: "Address Line", key: "addressLine" as const, ph: "City, State" },
                { label: "Affiliation Line", key: "affiliationLine" as const, ph: "AFFILIATED TO C.B.S.E. | AFF. NO.: ..." },
                { label: "Phone & Email Line", key: "phoneEmailLine" as const, ph: "PH.NO.: ... | EMAIL: ..." },
                { label: "Report Heading", key: "reportHeading" as const, ph: "Annual Progress Report" },
                { label: "Academic Session Override (optional)", key: "sessionOverride" as const, ph: `Auto (${sessionLabel})` },
                { label: "Scholastic Section Banner", key: "scholasticBanner" as const, ph: "SCHOLASTIC REPORT" },
                { label: "Cursive Celebration Text", key: "celebrationText" as const, ph: "Congratulations!" },
                { label: "Left Signature Label", key: "leftSignatureLabel" as const, ph: "CLASS TEACHER" },
                { label: "Right Signature Label", key: "rightSignatureLabel" as const, ph: "PRINCIPAL" },
              ].map((f) => (
                <div key={f.key}>
                  <label className="mb-1 block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                    {f.label}
                  </label>
                  <input
                    value={config[f.key]}
                    onChange={(e) => setConfig((prev) => ({ ...prev, [f.key]: e.target.value }))}
                    placeholder={f.ph}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-blue-500 focus:bg-white dark:border-[#2A3B5F] dark:bg-[#0D1628] dark:text-slate-100"
                  />
                </div>
              ))}

              <div className="sm:col-span-2 lg:col-span-4">
                <label className="mb-1 block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  Default Class Teacher&apos;s Remarks
                </label>
                <input
                  value={config.defaultRemarks}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, defaultRemarks: e.target.value }))
                  }
                  placeholder="Consistent progress throughout the academic session."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-blue-500 focus:bg-white dark:border-[#2A3B5F] dark:bg-[#0D1628] dark:text-slate-100"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CLASS SUBJECT PROFILES */}
      {activeTab === "subjects" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#243456] dark:bg-[#111B30] space-y-4">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Class Subject Profiles
            </h2>
            <p className="text-[11px] font-medium text-slate-500">
              Configure subjects taught in each class. Subject mappings determine marks entry and report cards.
            </p>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex flex-wrap items-end gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  Selected Class
                </label>
                <select
                  value={selectedClassName}
                  onChange={(e) => {
                    setSelectedClassName(e.target.value);
                    setSelectedSectionName("ALL");
                  }}
                  className="h-[38px] w-48 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-bold outline-none focus:border-blue-500 dark:border-[#2A3B5F] dark:bg-[#0D1628]"
                >
                  {classes.length === 0 ? (
                    <option value="">No classes loaded</option>
                  ) : (
                    classes.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))
                  )}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  Selected Section
                </label>
                <select
                  value={selectedSectionName}
                  onChange={(e) => setSelectedSectionName(e.target.value)}
                  className="h-[38px] w-48 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-bold outline-none focus:border-blue-500 dark:border-[#2A3B5F] dark:bg-[#0D1628]"
                >
                  <option value="ALL">All Sections (Default)</option>
                  {availableSections.map((sec) => (
                    <option key={sec.id} value={sec.name}>
                      {sec.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleToggleProfileLock}
                title={isCurrentProfileLocked ? "Unlock subjects to edit" : "Lock subjects"}
                className={`no-btn-anim inline-flex h-[38px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-extrabold transition ${
                  isCurrentProfileLocked
                    ? "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-200"
                    : "border-slate-200 bg-white text-slate-700 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700 dark:border-[#2A3B5F] dark:bg-[#0D1628] dark:text-slate-200"
                }`}
              >
                {isCurrentProfileLocked ? (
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
                onClick={handleCopySubjectsToAll}
                disabled={classes.length === 0 || isCurrentProfileLocked}
                className="no-btn-anim inline-flex h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-extrabold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#2A3B5F] dark:bg-[#0D1628] dark:text-slate-200"
              >
                <Check className="h-3.5 w-3.5" /> Copy to All {classes.length} Classes
              </button>
            </div>
          </div>

          {/* Count + Locked Badge */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {currentSubjectsList.map((s) => (
                <span
                  key={s}
                  className="rounded-full bg-[#E6EFF5] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#0B3B5B] dark:bg-sky-500/15 dark:text-sky-200"
                >
                  {s}
                </span>
              ))}
            </div>
            {isCurrentProfileLocked && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-amber-800">
                <Lock className="h-2.5 w-2.5" /> Locked
              </span>
            )}
          </div>

          {/* List-Wise Editable Subjects */}
          <div className="space-y-2.5">
            {currentSubjectsList.map((subName, idx) => {
              const isEditing = editingSubjectIdx === idx;
              return (
                <div
                  key={`${subName}-${idx}`}
                  className={`flex items-center gap-2.5 rounded-xl border px-2.5 py-2 transition ${
                    isEditing
                      ? "border-blue-400 bg-blue-50/40 dark:border-blue-500/50 dark:bg-blue-500/10"
                      : "border-slate-200 bg-slate-50/70 dark:border-[#243456] dark:bg-[#0D1628]"
                  }`}
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E6EFF5] text-xs font-extrabold text-[#0B3B5B] dark:bg-sky-500/15 dark:text-sky-300">
                    {idx + 1}
                  </span>

                  {isEditing ? (
                    <input
                      value={editingSubjectVal}
                      autoFocus
                      onChange={(e) => setEditingSubjectVal(e.target.value.toUpperCase())}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleSaveRenameSubject(idx);
                        else if (e.key === "Escape") {
                          setEditingSubjectIdx(null);
                          setEditingSubjectVal("");
                        }
                      }}
                      className="flex-1 rounded-lg border border-blue-400 bg-white px-3 py-1.5 text-xs font-extrabold uppercase text-slate-900 outline-none dark:bg-[#111B30] dark:text-white"
                    />
                  ) : (
                    <span className="flex-1 px-1 text-xs font-extrabold uppercase text-slate-800 dark:text-slate-100">
                      {subName}
                    </span>
                  )}

                  {isEditing ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleSaveRenameSubject(idx)}
                        title="Save name"
                        className="no-btn-anim inline-flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white hover:bg-blue-700"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSubjectIdx(null);
                          setEditingSubjectVal("");
                        }}
                        title="Cancel"
                        className="no-btn-anim inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-100 dark:border-[#2A3B5F] dark:bg-[#111B30]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isCurrentProfileLocked}
                        onClick={() => {
                          setEditingSubjectIdx(idx);
                          setEditingSubjectVal(subName);
                        }}
                        title={isCurrentProfileLocked ? "Profile is locked" : "Rename subject"}
                        className="no-btn-anim inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#2A3B5F] dark:bg-[#111B30] dark:text-slate-300"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={isCurrentProfileLocked || currentSubjectsList.length <= 1}
                        onClick={() => handleDeleteSubjectItem(idx)}
                        title={isCurrentProfileLocked ? "Profile is locked" : "Delete subject"}
                        className="no-btn-anim inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-500 hover:bg-rose-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 dark:border-rose-500/30 dark:bg-rose-500/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Add New Subject Row */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <input
              value={newSubjectInput}
              disabled={isCurrentProfileLocked}
              onChange={(e) => setNewSubjectInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleAddSubjectItem();
              }}
              placeholder="Add new subject (e.g. Science, Social Science, Computer)"
              className="min-w-[240px] flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium outline-none focus:border-blue-500 focus:bg-white disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#2A3B5F] dark:bg-[#0D1628]"
            />
            <button
              type="button"
              disabled={isCurrentProfileLocked}
              onClick={handleAddSubjectItem}
              className="no-btn-anim inline-flex items-center gap-1.5 rounded-xl bg-[#0B3B5B] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#082d46] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" /> Add Subject
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: CO-SCHOLASTIC INDICATORS */}
      {activeTab === "co-scholastic" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#243456] dark:bg-[#111B30] space-y-4">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Co-Scholastic Indicators &amp; Activity Profiles
            </h2>
            <p className="text-[11px] font-medium text-slate-500">
              Configure indicators assessed across terms. Changes apply instantly to Report Studio and student report cards.
            </p>
          </div>

          <div className="space-y-2.5">
            {config.coScholasticIndicators.map((ind, idx) => {
              const isEditing = editingIndicatorIdx === idx;
              return (
                <div
                  key={idx}
                  className={`flex items-center gap-2.5 rounded-xl border px-2.5 py-2 transition ${
                    isEditing
                      ? "border-blue-400 bg-blue-50/40 dark:border-blue-500/50 dark:bg-blue-500/10"
                      : "border-slate-200 bg-slate-50/70 dark:border-[#243456] dark:bg-[#0D1628]"
                  }`}
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E6EFF5] text-xs font-extrabold text-[#0B3B5B] dark:bg-sky-500/15 dark:text-sky-300">
                    {idx + 1}
                  </span>

                  {isEditing ? (
                    <input
                      value={editingIndicatorVal}
                      autoFocus
                      onChange={(e) => setEditingIndicatorVal(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          const clean = editingIndicatorVal.trim();
                          if (clean) {
                            const next = [...config.coScholasticIndicators];
                            next[idx] = clean;
                            setConfig((prev) => ({ ...prev, coScholasticIndicators: next }));
                          }
                          setEditingIndicatorIdx(null);
                          setEditingIndicatorVal("");
                        } else if (e.key === "Escape") {
                          setEditingIndicatorIdx(null);
                          setEditingIndicatorVal("");
                        }
                      }}
                      className="flex-1 rounded-lg border border-blue-400 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 outline-none dark:bg-[#111B30] dark:text-white"
                    />
                  ) : (
                    <span className="flex-1 px-1 text-xs font-semibold text-slate-800 dark:text-slate-100">
                      {ind}
                    </span>
                  )}

                  {isEditing ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          const clean = editingIndicatorVal.trim();
                          if (clean) {
                            const next = [...config.coScholasticIndicators];
                            next[idx] = clean;
                            setConfig((prev) => ({ ...prev, coScholasticIndicators: next }));
                          }
                          setEditingIndicatorIdx(null);
                          setEditingIndicatorVal("");
                        }}
                        title="Save indicator"
                        className="no-btn-anim inline-flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white hover:bg-blue-700"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingIndicatorIdx(null);
                          setEditingIndicatorVal("");
                        }}
                        title="Cancel"
                        className="no-btn-anim inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-100 dark:border-[#2A3B5F] dark:bg-[#111B30]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingIndicatorIdx(idx);
                          setEditingIndicatorVal(ind);
                        }}
                        title="Edit indicator"
                        className="no-btn-anim inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 dark:border-[#2A3B5F] dark:bg-[#111B30] dark:text-slate-300"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={config.coScholasticIndicators.length <= 1}
                        onClick={() => {
                          setConfig((prev) => ({
                            ...prev,
                            coScholasticIndicators: prev.coScholasticIndicators.filter(
                              (_, i) => i !== idx
                            ),
                          }));
                          if (editingIndicatorIdx === idx) {
                            setEditingIndicatorIdx(null);
                            setEditingIndicatorVal("");
                          }
                        }}
                        className="no-btn-anim inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-500 hover:bg-rose-600 hover:text-white disabled:opacity-40"
                        aria-label="Remove indicator"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <input
              value={newIndicator}
              onChange={(e) => setNewIndicator(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleAddIndicator();
              }}
              placeholder="Add new indicator (e.g. Moral Values, Yoga & Sports)"
              className="min-w-[240px] flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium outline-none focus:border-blue-500 focus:bg-white dark:border-[#2A3B5F] dark:bg-[#0D1628]"
            />
            <button
              type="button"
              onClick={handleAddIndicator}
              className="no-btn-anim inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-extrabold text-slate-800 hover:bg-slate-50 dark:border-[#2A3B5F] dark:bg-[#0D1628] dark:text-slate-100"
            >
              <Plus className="h-3.5 w-3.5" /> Add Indicator
            </button>
          </div>
        </div>
      )}

      {/* TAB 4: EXAM MARKS & CLASS RULES */}
      {activeTab === "rules" && (
        <div className="space-y-4">
          {/* Term I & II Components */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#243456] dark:bg-[#111B30] space-y-4">
            <div>
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Term I &amp; Term II Assessment Components
              </h2>
              <p className="text-[11px] font-medium text-slate-500">
                Modify P.T, N.B, S.E &amp; S.A-1 / S.A-2 labels and maximum marks. Changes sync in real time to Teachers &amp; Principal.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {(
                [
                  { key: "term1Components" as const, title: "Term I Components", total: term1Total },
                  { key: "term2Components" as const, title: "Term II Components", total: term2Total },
                ]
              ).map((term) => (
                <div
                  key={term.key}
                  className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4 space-y-2.5 dark:border-[#243456] dark:bg-[#0D1628]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100">
                      {term.title}
                    </span>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-700">
                      Max: {term.total}
                    </span>
                  </div>
                  {(
                    [
                      { f: "pt" as const, tag: "PT" },
                      { f: "nb" as const, tag: "NB" },
                      { f: "se" as const, tag: "SE" },
                      { f: "sa" as const, tag: "EXAM" },
                    ]
                  ).map((row) => (
                    <div key={row.f} className="flex items-center gap-2.5">
                      <span className="w-10 text-[10px] font-extrabold text-slate-400">
                        {row.tag}
                      </span>
                      <input
                        value={config[term.key][row.f].label}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            [term.key]: {
                              ...prev[term.key],
                              [row.f]: { ...prev[term.key][row.f], label: e.target.value },
                            },
                          }))
                        }
                        className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold outline-none focus:border-blue-500 dark:border-[#2A3B5F] dark:bg-[#111B30]"
                      />
                      <input
                        type="number"
                        min={0}
                        max={200}
                        value={config[term.key][row.f].max}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            [term.key]: {
                              ...prev[term.key],
                              [row.f]: {
                                ...prev[term.key][row.f],
                                max: Math.max(0, Number(e.target.value) || 0),
                              },
                            },
                          }))
                        }
                        className="w-16 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-center text-xs font-extrabold outline-none focus:border-blue-500 dark:border-[#2A3B5F] dark:bg-[#111B30]"
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Class-Wise SA / FA Marks Rules */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#243456] dark:bg-[#111B30] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Class-Wise SA / FA Marks Rules
                </h2>
                <p className="text-[11px] font-medium text-slate-500">
                  Override default component max marks for specific classes (e.g. Balvatika or Classes 1–5).
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddRule}
                className="no-btn-anim inline-flex items-center gap-1.5 rounded-xl bg-[#0B3B5B] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#082d46]"
              >
                <Plus className="h-3.5 w-3.5" /> Add New Rule
              </button>
            </div>

            <div className="space-y-4">
              {config.classRules.map((rule, rIdx) => {
                const ruleTotal = rule.ptMax + rule.nbMax + rule.seMax + rule.saMax;
                return (
                  <div
                    key={rule.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50/40 p-4 space-y-3 dark:border-[#243456] dark:bg-[#0D1628]"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-[#E6EFF5] px-2.5 py-0.5 text-[10px] font-extrabold text-[#0B3B5B]">
                          Rule #{rIdx + 1}
                        </span>
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-700">
                          Total: {ruleTotal} Marks
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setConfig((prev) => ({
                            ...prev,
                            classRules: prev.classRules.filter((x) => x.id !== rule.id),
                          }))
                        }
                        className="no-btn-anim inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-500 hover:bg-rose-600 hover:text-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                        Rule Name
                      </label>
                      <input
                        value={rule.name}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            classRules: prev.classRules.map((x) =>
                              x.id === rule.id ? { ...x, name: e.target.value } : x
                            ),
                          }))
                        }
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold outline-none focus:border-blue-500 dark:border-[#2A3B5F] dark:bg-[#111B30]"
                      />
                    </div>

                    <div>
                      <div className="mb-1.5 flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                          Applicable Classes
                        </span>
                        <span className="text-[10px] font-bold text-slate-500">
                          {rule.classes.length} selected
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                        {classes.map((c) => {
                          const key = c.name.toLowerCase();
                          const active = rule.classes.some((rc) => rc.toLowerCase() === key);
                          return (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() =>
                                setConfig((prev) => ({
                                  ...prev,
                                  classRules: prev.classRules.map((x) => {
                                    if (x.id !== rule.id) return x;
                                    const nextCls = active
                                      ? x.classes.filter((rc) => rc.toLowerCase() !== key)
                                      : [...x.classes, key];
                                    return { ...x, classes: nextCls };
                                  }),
                                }))
                              }
                              className={`no-btn-anim rounded-xl border px-3 py-1.5 text-center text-xs font-extrabold transition ${
                                active
                                  ? "border-[#0B3B5B] bg-[#0B3B5B] text-white shadow-xs"
                                  : "border-slate-200 bg-white text-slate-700 hover:border-blue-400 dark:border-[#2A3B5F] dark:bg-[#111B30] dark:text-slate-200"
                              }`}
                            >
                              {c.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <p className="mb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                        Max Marks Per Term
                      </p>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {[
                          { label: "P.T Max", field: "ptMax" as const },
                          { label: "N.B Max", field: "nbMax" as const },
                          { label: "S.E Max", field: "seMax" as const },
                          { label: "Exam (SA) Max", field: "saMax" as const },
                        ].map((m) => (
                          <div key={m.field}>
                            <label className="mb-1 block text-[10.5px] font-bold text-slate-600 dark:text-slate-300">
                              {m.label}
                            </label>
                            <input
                              type="number"
                              min={0}
                              max={200}
                              value={rule[m.field]}
                              onChange={(e) =>
                                setConfig((prev) => ({
                                  ...prev,
                                  classRules: prev.classRules.map((x) =>
                                    x.id === rule.id
                                      ? { ...x, [m.field]: Math.max(0, Number(e.target.value) || 0) }
                                      : x
                                  ),
                                }))
                              }
                              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-extrabold outline-none focus:border-blue-500 dark:border-[#2A3B5F] dark:bg-[#111B30]"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Bottom Save Configuration Bar */}
      <div className="flex justify-end pt-1">
        <button
          type="button"
          onClick={handleSave}
          className="no-btn-anim inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-5 py-2.5 text-xs font-extrabold text-white shadow-md transition hover:from-amber-600 hover:to-orange-600"
        >
          <Save className="h-4 w-4" /> Save Configuration
        </button>
      </div>
    </div>
  );
};
