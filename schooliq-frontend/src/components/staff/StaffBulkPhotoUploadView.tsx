"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  CloudUpload,
  FolderArchive,
  FolderOpen,
  Image as ImageIcon,
  ImagePlus,
  Loader2,
  RefreshCw,
  RotateCcw,
  Search,
  Users,
  X,
} from "lucide-react";
import { StaffNav } from "@/components/staff/StaffNav";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";
import { resolveMediaSrc } from "@/lib/studentMappers";
import {
  compressPhotoForUpload,
  extractImagesFromFileList,
  extractImagesFromZipFile,
  isZipFileBuffer,
  type ExtractedPhotoCandidate,
} from "@/lib/studentPhotoZip";

type StaffRecord = {
  membershipId: string;
  userId: string;
  name: string;
  email: string;
  role: string;
  designation: string;
  code: string;
  department: string;
  avatarUrl: string | null;
};

type StaffMatchMethod = "STAFF_ID" | "STAFF_NAME" | "PARTIAL" | "UNMATCHED";

type MatchedStaffPhoto = ExtractedPhotoCandidate & {
  matchedStaffId: string | null;
  matchMethod: StaffMatchMethod;
  confidence: number;
};

type FilterTab = "ALL" | "MATCHED" | "UNMATCHED";

const METHOD_BADGE: Record<StaffMatchMethod, { label: string; cls: string }> = {
  STAFF_ID: {
    label: "Staff ID Match",
    cls: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
  },
  STAFF_NAME: {
    label: "Name Match",
    cls: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30",
  },
  PARTIAL: {
    label: "Fuzzy Match",
    cls: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
  },
  UNMATCHED: {
    label: "Unmatched",
    cls: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30",
  },
};

function normToken(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/\.[a-z0-9]+$/i, "")
    .replace(/[^a-z0-9]/g, "");
}

function autoMatchPhotosToStaff(
  photos: ExtractedPhotoCandidate[],
  staffList: StaffRecord[]
): MatchedStaffPhoto[] {
  return photos.map((p) => {
    const base = p.fileName.replace(/\.[^.]+$/, "");
    const clean = normToken(base);
    if (!clean) {
      return { ...p, matchedStaffId: null, matchMethod: "UNMATCHED", confidence: 0 };
    }

    // 1. Exact Staff ID / Code / Numeric ID match (no prefix/substring false positives like "1013" matching "1")
    const cleanDigits = clean.replace(/\D/g, "");
    const byId = staffList.find((s) => {
      const codeNorm = normToken(s.code);
      const codeDigits = s.code.replace(/\D/g, "");
      const idNorm = normToken(s.membershipId);
      const exactStringMatch = Boolean(codeNorm && clean === codeNorm);
      const exactNumericMatch = Boolean(
        cleanDigits &&
          codeDigits &&
          clean === cleanDigits &&
          Number(cleanDigits) === Number(codeDigits)
      );
      return exactStringMatch || exactNumericMatch || clean === idNorm;
    });
    if (byId) {
      return { ...p, matchedStaffId: byId.membershipId, matchMethod: "STAFF_ID", confidence: 100 };
    }

    // 2. Exact Full Name match
    const byName = staffList.find((s) => {
      const nameNorm = normToken(s.name);
      return nameNorm && (clean === nameNorm || clean.includes(nameNorm));
    });
    if (byName) {
      return { ...p, matchedStaffId: byName.membershipId, matchMethod: "STAFF_NAME", confidence: 92 };
    }

    // 3. Partial token overlap on name
    const tokens = base
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length >= 3);
    if (tokens.length > 0) {
      const byPartial = staffList.find((s) => {
        const lowerName = s.name.toLowerCase();
        return tokens.every((t) => lowerName.includes(t));
      });
      if (byPartial) {
        return {
          ...p,
          matchedStaffId: byPartial.membershipId,
          matchMethod: "PARTIAL",
          confidence: 75,
        };
      }
    }

    return { ...p, matchedStaffId: null, matchMethod: "UNMATCHED", confidence: 0 };
  });
}

export const StaffBulkPhotoUploadView: React.FC = () => {
  const { success, error: showError } = useToast();

  const zipInputRef = useRef<HTMLInputElement | null>(null);
  const folderInputRef = useRef<HTMLInputElement | null>(null);
  const filesInputRef = useRef<HTMLInputElement | null>(null);

  const [staffList, setStaffList] = useState<StaffRecord[]>([]);
  const [loadingStaff, setLoadingStaff] = useState(true);
  const [photos, setPhotos] = useState<MatchedStaffPhoto[]>([]);
  const [extracting, setExtracting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number }>({ done: 0, total: 0 });
  const [filterTab, setFilterTab] = useState<FilterTab>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [dragActive, setDragActive] = useState(false);

  const loadStaff = useCallback(async () => {
    setLoadingStaff(true);
    try {
      const res = await fetch("/api/school/users", { cache: "no-store" });
      const json = (await res.json().catch(() => ({}))) as {
        users?: Array<{
          membershipId: string;
          userId: string;
          name: string;
          email: string;
          role: string;
          designation?: string;
          avatarUrl?: string | null;
          assignedScope?: Record<string, unknown> | null;
        }>;
      };
      const rows = Array.isArray(json.users) ? json.users : [];
      const mapped: StaffRecord[] = rows.map((u, i) => {
        const scope = u.assignedScope && typeof u.assignedScope === "object" ? u.assignedScope : {};
        const code =
          typeof scope.employeeId === "string" && scope.employeeId.trim()
            ? scope.employeeId.trim()
            : typeof scope.employeeCode === "string" && scope.employeeCode.trim()
              ? scope.employeeCode.trim()
              : typeof scope.staffCode === "string" && scope.staffCode.trim()
                ? scope.staffCode.trim()
                : typeof scope.empId === "string" && scope.empId.trim()
                  ? scope.empId.trim()
                  : `EMP-${String(i + 1).padStart(3, "0")}`;
        const dept =
          typeof scope.department === "string" && scope.department.trim()
            ? scope.department.trim()
            : "General";
        const avatar =
          (typeof scope.avatarUrl === "string" && scope.avatarUrl) || u.avatarUrl || null;
        return {
          membershipId: u.membershipId,
          userId: u.userId,
          name: u.name || "Staff",
          email: u.email || "",
          role: u.role || "STAFF",
          designation: u.designation || u.role || "Staff",
          code,
          department: dept,
          avatarUrl: avatar,
        };
      });
      setStaffList(mapped);
    } catch {
      showError("Could not load staff directory.");
    } finally {
      setLoadingStaff(false);
    }
  }, [showError]);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      void loadStaff();
    });
    return () => cancelAnimationFrame(raf);
  }, [loadStaff]);

  const handleIncomingFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    setExtracting(true);
    try {
      const extracted: ExtractedPhotoCandidate[] = [];
      for (const file of files) {
        const buf = await file.arrayBuffer();
        if (file.name.toLowerCase().endsWith(".zip") || isZipFileBuffer(buf)) {
          const zipImgs = await extractImagesFromZipFile(file);
          extracted.push(...zipImgs);
        }
      }
      const nonZipImgs = extractImagesFromFileList(files);
      const all = [...extracted, ...nonZipImgs];
      if (all.length === 0) {
        showError("No valid JPG, PNG, or WEBP images found.");
        return;
      }

      const matched = autoMatchPhotosToStaff(all, staffList);
      setPhotos((prev) => {
        const existingNames = new Set(prev.map((p) => p.fileName));
        const fresh = matched.filter((m) => !existingNames.has(m.fileName));
        return [...prev, ...fresh];
      });
      const hitCount = matched.filter((m) => m.matchedStaffId).length;
      success(`Loaded ${all.length} photo(s) — ${hitCount} auto-matched by Staff ID / Name!`);
    } catch {
      showError("Failed to read selected photos or ZIP.");
    } finally {
      setExtracting(false);
    }
  };

  const handleUploadMatched = async () => {
    const queue = photos.filter((p) => p.matchedStaffId);
    if (queue.length === 0) {
      showError("No matched photos ready to upload.");
      return;
    }

    setUploading(true);
    setProgress({ done: 0, total: queue.length });

    let successCount = 0;
    const failed: string[] = [];

    for (let i = 0; i < queue.length; i += 1) {
      const item = queue[i];
      const staffId = item.matchedStaffId!;
      try {
        const optimizedFile = await compressPhotoForUpload(item.file);
        const form = new FormData();
        form.append("file", optimizedFile);
        form.append("folder", "staff-photos");

        const upRes = await fetch("/api/upload", {
          method: "POST",
          body: form,
        });
        const upJson = (await upRes.json().catch(() => null)) as {
          success?: boolean;
          url?: string;
        } | null;

        if (!upRes.ok || !upJson?.success || !upJson?.url) {
          failed.push(item.fileName);
        } else {
          const patchRes = await fetch(`/api/school/users/${encodeURIComponent(staffId)}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              avatarUrl: upJson.url,
              assignedScope: { avatarUrl: upJson.url },
            }),
          });
          if (patchRes.ok) {
            successCount += 1;
          } else {
            failed.push(item.fileName);
          }
        }
      } catch {
        failed.push(item.fileName);
      }
      setProgress({ done: i + 1, total: queue.length });
    }

    setUploading(false);
    if (successCount > 0) {
      success(`Successfully updated ${successCount} staff profile photo(s)!`);
      setPhotos((prev) => prev.filter((p) => !p.matchedStaffId || failed.includes(p.fileName)));
      await loadStaff();
    }
    if (failed.length > 0) {
      showError(`Failed to upload ${failed.length} photo(s): ${failed.slice(0, 3).join(", ")}`);
    }
  };

  const visiblePhotos = useMemo(() => {
    return photos.filter((p) => {
      if (filterTab === "MATCHED" && !p.matchedStaffId) return false;
      if (filterTab === "UNMATCHED" && p.matchedStaffId) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const stu = staffList.find((s) => s.membershipId === p.matchedStaffId);
        const hit =
          p.fileName.toLowerCase().includes(q) ||
          (stu?.name.toLowerCase().includes(q) ?? false) ||
          (stu?.code.toLowerCase().includes(q) ?? false);
        if (!hit) return false;
      }
      return true;
    });
  }, [photos, filterTab, searchQuery, staffList]);

  const matchedCount = useMemo(() => photos.filter((p) => p.matchedStaffId).length, [photos]);
  const unmatchedCount = photos.length - matchedCount;
  const missingPhotoStaff = useMemo(
    () => staffList.filter((s) => !s.avatarUrl).length,
    [staffList]
  );

  return (
    <div className="space-y-5">
      <StaffNav />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Camera className="h-5 w-5 text-blue-600" />
            Bulk Staff Photo Upload
          </h1>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Upload ZIP, folder, or multiple photos named by Staff ID (e.g. EMP-001.jpg) or Staff Name — auto-matched to staff profiles.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => void loadStaff()}
            disabled={loadingStaff}
            leftIcon={<RefreshCw className={`h-3.5 w-3.5 ${loadingStaff ? "animate-spin" : ""}`} />}
          >
            Refresh Staff ({staffList.length})
          </Button>
          {photos.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPhotos([])}
              leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
            >
              Clear Queue
            </Button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="p-4">
          <p className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400">
            Total Staff
          </p>
          <p className="mt-1 text-2xl font-black text-slate-900 dark:text-white">
            {staffList.length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-[10.5px] font-extrabold uppercase tracking-wider text-amber-600">
            Missing Photo
          </p>
          <p className="mt-1 text-2xl font-black text-amber-600">{missingPhotoStaff}</p>
        </Card>
        <Card className="p-4">
          <p className="text-[10.5px] font-extrabold uppercase tracking-wider text-emerald-600">
            Matched Ready
          </p>
          <p className="mt-1 text-2xl font-black text-emerald-600">{matchedCount}</p>
        </Card>
        <Card className="p-4">
          <p className="text-[10.5px] font-extrabold uppercase tracking-wider text-rose-600">
            Unmatched
          </p>
          <p className="mt-1 text-2xl font-black text-rose-600">{unmatchedCount}</p>
        </Card>
      </div>

      {/* Dropzone */}
      <Card
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          if (e.dataTransfer.files) void handleIncomingFiles(e.dataTransfer.files);
        }}
        className={`border-2 border-dashed p-6 text-center transition ${
          dragActive
            ? "border-blue-500 bg-blue-50/70 dark:bg-blue-500/10"
            : "border-slate-300 bg-white dark:border-[#2A3B5F] dark:bg-[#111B30]"
        }`}
      >
        <CardContent className="space-y-4 p-0">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-sky-400">
            {extracting ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : (
              <CloudUpload className="h-6 w-6" />
            )}
          </div>
          <div>
            <p className="text-sm font-extrabold text-slate-900 dark:text-white">
              Drop Staff Photos, Folder, or ZIP File Here
            </p>
            <p className="mt-1 text-xs text-slate-500">
              File naming tips: <code className="font-mono">EMP-001.jpg</code> or{" "}
              <code className="font-mono">Ramesh_Sharma.png</code> (JPG, PNG, WEBP)
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <input
              ref={filesInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && void handleIncomingFiles(e.target.files)}
            />
            <input
              ref={zipInputRef}
              type="file"
              accept=".zip"
              className="hidden"
              onChange={(e) => e.target.files && void handleIncomingFiles(e.target.files)}
            />
            <input
              ref={folderInputRef}
              type="file"
              multiple
              // @ts-expect-error webkitdirectory is supported in Chromium/Safari
              webkitdirectory=""
              className="hidden"
              onChange={(e) => e.target.files && void handleIncomingFiles(e.target.files)}
            />

            <Button
              size="sm"
              onClick={() => filesInputRef.current?.click()}
              leftIcon={<ImagePlus className="h-4 w-4" />}
            >
              Select Photos
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => folderInputRef.current?.click()}
              leftIcon={<FolderOpen className="h-4 w-4" />}
            >
              Select Folder
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => zipInputRef.current?.click()}
              leftIcon={<FolderArchive className="h-4 w-4" />}
            >
              Upload ZIP
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Matched Queue Controls */}
      {photos.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-[#243456] dark:bg-[#111B30]">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { key: "ALL", label: `All (${photos.length})` },
                  { key: "MATCHED", label: `Matched (${matchedCount})` },
                  { key: "UNMATCHED", label: `Unmatched (${unmatchedCount})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilterTab(tab.key)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                    filterTab === tab.key
                      ? "bg-slate-900 text-white dark:bg-blue-600"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-[#0D1628] dark:text-slate-300"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search photo or staff..."
                  className="h-9 rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs font-semibold outline-none focus:border-blue-500 dark:border-[#2A3B5F] dark:bg-[#0D1628]"
                />
              </div>

              <Button
                size="sm"
                disabled={uploading || matchedCount === 0}
                onClick={() => void handleUploadMatched()}
                leftIcon={
                  uploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )
                }
              >
                {uploading
                  ? `Uploading ${progress.done}/${progress.total}...`
                  : `Upload ${matchedCount} Matched Photo(s)`}
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visiblePhotos.map((p) => {
              const matchedStaff = staffList.find((s) => s.membershipId === p.matchedStaffId);
              const badge = METHOD_BADGE[p.matchMethod];
              return (
                <Card
                  key={p.fileName}
                  className="overflow-hidden border border-slate-200 bg-white p-3 dark:border-[#243456] dark:bg-[#111B30]"
                >
                  <div className="flex items-start gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.previewUrl}
                      alt={p.fileName}
                      className="h-16 w-14 shrink-0 rounded-xl border border-slate-200 object-cover object-top"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-start justify-between gap-1">
                        <p className="truncate text-xs font-extrabold text-slate-900 dark:text-white">
                          {p.fileName}
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            setPhotos((prev) => prev.filter((x) => x.fileName !== p.fileName))
                          }
                          className="text-slate-400 hover:text-rose-500"
                          title="Remove"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span
                        className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                      {matchedStaff && (
                        <p className="truncate text-[11px] font-bold text-slate-700 dark:text-slate-200">
                          {matchedStaff.name} ({matchedStaff.code})
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-2.5">
                    <select
                      value={p.matchedStaffId || ""}
                      onChange={(e) => {
                        const nextId = e.target.value || null;
                        setPhotos((prev) =>
                          prev.map((x) =>
                            x.fileName === p.fileName
                              ? {
                                  ...x,
                                  matchedStaffId: nextId,
                                  matchMethod: nextId ? "STAFF_ID" : "UNMATCHED",
                                }
                              : x
                          )
                        );
                      }}
                      className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 text-[11px] font-semibold outline-none focus:border-blue-500 dark:border-[#2A3B5F] dark:bg-[#0D1628]"
                    >
                      <option value="">-- Assign Staff Manually --</option>
                      {staffList.map((s) => (
                        <option key={s.membershipId} value={s.membershipId}>
                          {s.name} ({s.code}) — {s.designation}
                        </option>
                      ))}
                    </select>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Existing Staff Preview */}
      {photos.length === 0 && staffList.length > 0 && (
        <Card className="p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5" /> Current Staff Photo Status ({staffList.length})
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-6">
            {staffList.slice(0, 18).map((s) => (
              <div
                key={s.membershipId}
                className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-2 dark:border-[#243456] dark:bg-[#0D1628]"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-white">
                  {s.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={resolveMediaSrc(s.avatarUrl) || undefined}
                      alt={s.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="h-4 w-4 text-slate-300" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-bold text-slate-900 dark:text-white">
                    {s.name}
                  </p>
                  <p className="truncate text-[9.5px] font-semibold text-slate-400">{s.code}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};
