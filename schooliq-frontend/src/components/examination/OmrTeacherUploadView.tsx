"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Camera, CheckCircle2, FileUp, Loader2, ShieldCheck, ExternalLink, Filter } from "lucide-react";
import { OmrCameraCaptureModal } from "./OmrCameraCaptureModal";
import { apiUploadOmrScan } from "@/services/examinationsApiService";
import { getActiveAuthSession } from "@/services/masterAdminStore";
import { normalizeRole } from "@/lib/rbac";

interface DutyItem {
  id: string;
  examId: string;
  classId: string;
  className: string;
  status: string;
  uploadedCount: number;
}

interface EnrichedScanItem {
  id: string;
  originalFileName: string;
  status: string;
  totalPages: number;
  processedPages: number;
  createdAt: string;
  uploadedByName?: string;
  uploadedByEmail?: string | null;
  assignedClass?: string | null;
}

export default function OmrTeacherUploadView() {
  const [isTeacher, setIsTeacher] = useState(true);
  const [adminScans, setAdminScans] = useState<EnrichedScanItem[]>([]);
  const [classFilter, setClassFilter] = useState("");
  const [teacherFilter, setTeacherFilter] = useState("");
  const [duties, setDuties] = useState<DutyItem[]>([]);
  const [selectedDutyId, setSelectedDutyId] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const role = normalizeRole(getActiveAuthSession()?.user?.role);
    const teacherMode = role === "TEACHER";
    setIsTeacher(teacherMode);

    (async () => {
      try {
        const resp = await fetch("/api/examinations/omr-duties/my");
        const json = await resp.json();
        if (resp.ok && json?.success && Array.isArray(json.duties)) {
          setDuties(json.duties);
          if (json.duties.length > 0) setSelectedDutyId(json.duties[0].id);
        }
        if (!teacherMode) {
          const scansResp = await fetch("/api/examinations/omr/scans?limit=100");
          const scansJson = await scansResp.json().catch(() => null);
          if (scansResp.ok && scansJson?.success && Array.isArray(scansJson.scans)) {
            setAdminScans(scansJson.scans);
          }
        }
      } catch {
        setErrorMsg("Unable to load assigned classes.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const selectedDuty = duties.find((d) => d.id === selectedDutyId) || null;

  const handleUpload = async (file: File) => {
    if (!selectedDuty) {
      setErrorMsg("Please select your assigned class first.");
      return;
    }
    setErrorMsg(null);
    setSuccessMsg(null);
    setUploading(true);
    const res = await apiUploadOmrScan({
      examId: selectedDuty.examId,
      file,
      allowDuplicate: true,
    });
    setUploading(false);
    if (!res.success) {
      setErrorMsg(res.error || "Upload failed. Please try again.");
      return;
    }
    setSuccessMsg(
      `✅ ${selectedDuty.className} ke OMR sheets successfully Admin ko bhej diye gaye!`
    );
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md space-y-5 p-4 pb-16">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2 text-blue-700">
          <ShieldCheck className="h-5 w-5" />
          <h1 className="text-lg font-bold text-slate-900">Teacher OMR Upload</h1>
        </div>
        <p className="mt-1 text-xs text-slate-600">
          Apni class select karein aur phone camera ya PDF se OMR sheet upload karein.
        </p>
      </div>

      {duties.length === 0 ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-center text-sm text-amber-800">
          Abhi aapko koi exam class assign nahi hui hai. School Admin se contact karein.
        </div>
      ) : (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
              Assigned Class
            </label>
            <select
              value={selectedDutyId}
              onChange={(e) => setSelectedDutyId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-base font-semibold text-slate-900 focus:border-blue-500 focus:outline-none"
            >
              {duties.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.className}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            disabled={uploading}
            onClick={() => setShowCamera(true)}
            className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-blue-600 px-5 py-4 text-base font-bold text-white shadow-sm active:scale-[0.99] disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Camera className="h-5 w-5" />
            )}
            Scan with Camera
          </button>

          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="flex w-full items-center justify-center gap-2.5 rounded-xl border-2 border-slate-300 bg-slate-50 px-5 py-4 text-base font-semibold text-slate-800 active:scale-[0.99] disabled:opacity-50"
          >
            <FileUp className="h-5 w-5 text-blue-600" />
            Upload PDF / Photo
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,image/png,image/jpeg"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleUpload(f);
              e.target.value = "";
            }}
          />

          {errorMsg && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm font-medium text-rose-700">
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}
        </div>
      )}

      {!isTeacher && (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Teacher OMR Uploads Tracker
              </h2>
              <p className="text-xs text-slate-500">
                Kis teacher ne kis assigned class ka OMR upload kiya hai — yahan filter karke dekhein.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <Filter className="h-3.5 w-3.5" />
                Filters:
              </div>
              <select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
              >
                <option value="">All Classes</option>
                {Array.from(
                  new Set(adminScans.map((s) => s.assignedClass).filter(Boolean))
                ).map((cls) => (
                  <option key={cls} value={cls || ""}>
                    {cls}
                  </option>
                ))}
              </select>
              <select
                value={teacherFilter}
                onChange={(e) => setTeacherFilter(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
              >
                <option value="">All Teachers</option>
                {Array.from(
                  new Set(adminScans.map((s) => s.uploadedByName).filter(Boolean))
                ).map((t) => (
                  <option key={t} value={t || ""}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-3 font-semibold">Uploaded By (Teacher)</th>
                  <th className="py-2 pr-3 font-semibold">Assigned Class</th>
                  <th className="py-2 pr-3 font-semibold">File &amp; Pages</th>
                  <th className="py-2 pr-3 font-semibold">Status</th>
                  <th className="py-2 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {adminScans
                  .filter((s) => {
                    if (classFilter && s.assignedClass !== classFilter) return false;
                    if (teacherFilter && s.uploadedByName !== teacherFilter) return false;
                    return true;
                  })
                  .map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50">
                      <td className="py-2.5 pr-3">
                        <div className="font-semibold text-slate-900">
                          {s.uploadedByName || "Admin / Staff"}
                        </div>
                        {s.uploadedByEmail && (
                          <div className="text-[11px] text-slate-500">
                            {s.uploadedByEmail}
                          </div>
                        )}
                      </td>
                      <td className="py-2.5 pr-3">
                        <span className="inline-flex rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                          {s.assignedClass || "Unassigned"}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3">
                        <div className="font-medium text-slate-800">
                          {s.originalFileName}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {s.processedPages}/{s.totalPages} pages ·{" "}
                          {new Date(s.createdAt).toLocaleString()}
                        </div>
                      </td>
                      <td className="py-2.5 pr-3">
                        <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                          {s.status}
                        </span>
                      </td>
                      <td className="py-2.5 text-right">
                        <Link
                          href="/examination/omr-scanner"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-blue-600 hover:bg-blue-50"
                        >
                          Open Scanner
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <OmrCameraCaptureModal
        open={showCamera}
        onClose={() => setShowCamera(false)}
        onCaptureFile={(file) => void handleUpload(file)}
      />
    </div>
  );
}

