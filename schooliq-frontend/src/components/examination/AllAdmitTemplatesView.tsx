"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Clock,
  ExternalLink,
  FileCheck2,
  FolderOpen,
  IdCard,
  Plus,
  Printer,
  Search,
  Trash2,
} from "lucide-react";
import { getActiveAuthSession } from "@/services/masterAdminStore";
import { useToast } from "@/components/ui/Toast";

type SavedTemplateItem = {
  storageKey: string;
  className: string;
  sectionName: string;
  docType: string;
  examName: string;
  templateId: string;
  subjectsCount: number;
  status: "DRAFT" | "FINAL";
  updatedAt: string;
};

const TEMPLATE_SWATCH: Record<string, string> = {
  "classic-navy": "from-[#0B1E47] to-[#1E40AF]",
  "royal-emerald": "from-[#064E3B] to-[#059669]",
  "modern-crimson": "from-[#7F1D1D] to-[#DC2626]",
  "minimal-slate": "from-[#1E293B] to-[#475569]",
  "cbse-official-teal": "from-[#0F4C5C] to-[#1D6B7A]",
};

function parseKeyLabels(key: string, prefix: string): { cls: string; sec: string } {
  const rest = key.replace(prefix, "").replace(/_/g, " ").trim();
  const parts = rest.split(" ");
  if (parts.length <= 1) return { cls: rest || "Class", sec: "All" };
  const sec = parts[parts.length - 1];
  const cls = parts.slice(0, -1).join(" ");
  return { cls, sec };
}

export const AllAdmitTemplatesView: React.FC = () => {
  const { success: showSuccess } = useToast();
  const [schoolCode, setSchoolCode] = useState("SCHOOL");
  const [items, setItems] = useState<SavedTemplateItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "FINAL" | "DRAFT">("ALL");
  const [armedDeleteKey, setArmedDeleteKey] = useState<string | null>(null);

  const loadSavedTemplates = (code: string) => {
    const prefix = `schooliq_admit_studio_${code}_`.toLowerCase().replace(/[^a-z0-9_]+/g, "_");
    const found: SavedTemplateItem[] = [];
    try {
      for (let i = 0; i < localStorage.length; i += 1) {
        const key = localStorage.key(i);
        if (!key || !key.startsWith(prefix)) continue;
        // Auto-remove stale fallback keys created before class finished loading
        if (key.endsWith("_cls_sec")) {
          localStorage.removeItem(key);
          continue;
        }
        const raw = localStorage.getItem(key);
        if (!raw) continue;
        const parsed = JSON.parse(raw) as {
          className?: string;
          sectionName?: string;
          docType?: string;
          examName?: string;
          templateId?: string;
          rows?: unknown[];
          status?: "DRAFT" | "FINAL";
          updatedAt?: string;
        };
        // Only show templates explicitly saved via the Save button (skip silent auto-save drafts)
        if (parsed.status !== "FINAL") continue;
        const fallback = parseKeyLabels(key, prefix);
        found.push({
          storageKey: key,
          className: (parsed.className || fallback.cls || "Class").trim(),
          sectionName: (parsed.sectionName || fallback.sec || "All").trim(),
          docType: parsed.docType || "Admit Card",
          examName: parsed.examName || "Examination",
          templateId: parsed.templateId || "classic-navy",
          subjectsCount: Array.isArray(parsed.rows) ? parsed.rows.length : 0,
          status: parsed.status === "FINAL" ? "FINAL" : "DRAFT",
          updatedAt: parsed.updatedAt || "",
        });
      }
    } catch {
      // Ignore parse errors
    }
    found.sort((a, b) => a.className.localeCompare(b.className));
    setItems(found);
  };

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const s = getActiveAuthSession();
      const code = s?.tenant?.schoolCode || "SCHOOL";
      setSchoolCode(code);
      loadSavedTemplates(code);
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const filtered = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return items.filter((item) => {
      if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
      if (q) {
        const hay = `${item.className} ${item.sectionName} ${item.examName} ${item.docType}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [items, searchQuery, statusFilter]);

  const handleDelete = (item: SavedTemplateItem) => {
    try {
      localStorage.removeItem(item.storageKey);
    } catch {
      // Ignore storage error
    }
    setItems((prev) => prev.filter((x) => x.storageKey !== item.storageKey));
    setArmedDeleteKey(null);
    showSuccess(`Template "${item.className} – ${item.sectionName}" deleted.`);
  };

  const handleArmDelete = (key: string) => {
    setArmedDeleteKey(key);
    window.setTimeout(() => {
      setArmedDeleteKey((curr) => (curr === key ? null : curr));
    }, 4000);
  };

  return (
    <div className="space-y-5 pb-10">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-md">
            <FolderOpen className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              All Template
            </h1>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Saved Admit Card &amp; Date Sheet templates organized by Class &amp; Section
            </p>
          </div>
        </div>

        <Link
          href="/examination/generate-admit-card"
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" /> New Admit Card
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-[#243456] dark:bg-[#111B30]">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search class, section, exam..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-xs font-medium outline-none focus:border-blue-500 dark:border-[#2A3B5F] dark:bg-[#0D1628]"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {(["ALL", "FINAL", "DRAFT"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`no-btn-anim rounded-full border px-3 py-1 text-[11px] font-bold transition ${
                statusFilter === st
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-[#2A3B5F] dark:bg-[#0D1628] dark:text-slate-300"
              }`}
            >
              {st === "ALL" ? `All (${items.length})` : st === "FINAL" ? "Final Saved" : "Draft"}
            </button>
          ))}
        </div>
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-[#2A3B5F] dark:bg-[#111B30]">
          <IdCard className="mx-auto mb-3 h-10 w-10 text-slate-300" />
          <h3 className="text-sm font-extrabold text-slate-700 dark:text-slate-200">
            No saved templates found for {schoolCode}
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Open <strong>Generate Admit Card</strong>, configure any class &amp; section, and click Save.
          </p>
          <Link
            href="/examination/generate-admit-card"
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
          >
            <Plus className="h-3.5 w-3.5" /> Open Generate Admit Card
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((item) => {
            const swatch = TEMPLATE_SWATCH[item.templateId] || TEMPLATE_SWATCH["classic-navy"];
            return (
              <div
                key={item.storageKey}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md dark:border-[#243456] dark:bg-[#111B30]"
              >
                {/* Mini Template Header */}
                <div className={`bg-gradient-to-r ${swatch} px-4 py-3 text-white`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-extrabold">{item.className}</p>
                      <p className="truncate text-[11px] font-semibold text-white/80">
                        Section: {item.sectionName}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase ${
                        item.status === "FINAL"
                          ? "bg-emerald-400/25 text-emerald-100 border border-emerald-300/40"
                          : "bg-amber-400/25 text-amber-100 border border-amber-300/40"
                      }`}
                    >
                      {item.status === "FINAL" ? "Final" : "Draft"}
                    </span>
                  </div>
                </div>

                {/* Body */}
                <div className="p-4 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800 dark:text-slate-100 truncate">
                      {item.examName}
                    </span>
                    <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {item.docType}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <FileCheck2 className="h-3.5 w-3.5 text-blue-500" />
                      {item.subjectsCount} Subjects
                    </span>
                    {item.updatedAt && (
                      <span className="inline-flex items-center gap-1 font-medium">
                        <Clock className="h-3 w-3" />
                        {item.updatedAt}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 border-t border-slate-100 pt-2.5 dark:border-[#243456]">
                    <Link
                      href={`/examination/generate-admit-card?class=${encodeURIComponent(item.className)}&section=${encodeURIComponent(item.sectionName)}`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-600 hover:text-white transition dark:bg-blue-500/15 dark:text-blue-300"
                    >
                      <ExternalLink className="h-3.5 w-3.5" /> Open
                    </Link>
                    <Link
                      href={`/examination/generate-admit-card?class=${encodeURIComponent(item.className)}&section=${encodeURIComponent(item.sectionName)}&print=1`}
                      title="Print 3-up A4 Admit Cards"
                      aria-label="Print Admit Cards"
                      className="no-btn-anim inline-flex h-8 w-8 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white transition dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                    >
                      <Printer className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onDoubleClick={() => handleArmDelete(item.storageKey)}
                      onClick={() => {
                        if (armedDeleteKey === item.storageKey) {
                          handleDelete(item);
                        }
                      }}
                      title={
                        armedDeleteKey === item.storageKey
                          ? "Click again to confirm delete"
                          : "Double-click to unlock delete"
                      }
                      aria-label={
                        armedDeleteKey === item.storageKey
                          ? "Click to delete template"
                          : "Double-click to unlock delete"
                      }
                      className={`no-btn-anim inline-flex h-8 w-8 items-center justify-center rounded-xl border transition ${
                        armedDeleteKey === item.storageKey
                          ? "border-rose-500 bg-rose-600 text-white shadow-sm ring-2 ring-rose-200"
                          : "border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed opacity-65 hover:opacity-90 dark:border-[#2A3B5F] dark:bg-slate-800 dark:text-slate-500"
                      }`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
