"use client";

import React, { useEffect, useRef, useState } from "react";
import { Camera, CheckCircle2, FileUp, Loader2, ShieldCheck } from "lucide-react";
import { OmrCameraCaptureModal } from "./OmrCameraCaptureModal";
import { apiUploadOmrScan } from "@/services/examinationsApiService";

interface DutyItem {
  id: string;
  examId: string;
  classId: string;
  className: string;
  status: string;
  uploadedCount: number;
}

export default function OmrTeacherUploadView() {
  const [duties, setDuties] = useState<DutyItem[]>([]);
  const [selectedDutyId, setSelectedDutyId] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const resp = await fetch("/api/examinations/omr-duties/my");
        const json = await resp.json();
        if (resp.ok && json?.success && Array.isArray(json.duties)) {
          setDuties(json.duties);
          if (json.duties.length > 0) setSelectedDutyId(json.duties[0].id);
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

      <OmrCameraCaptureModal
        open={showCamera}
        onClose={() => setShowCamera(false)}
        onCaptureFile={(file) => void handleUpload(file)}
      />
    </div>
  );
}

