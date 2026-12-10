"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Loader2,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import {
  parseTabularStudentsText,
  readSpreadsheetFileToTabularText,
} from "@/lib/studentSpreadsheetParser";
import { apiImportExpoCandidates } from "@/services/examinationsApiService";
import type { ExpoCandidateImportResponse } from "@/types/examinations";

interface ExpoCandidatesImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  examId: string;
  examTitle: string;
  examClassName?: string;
  onImported: () => Promise<void> | void;
}

export const ExpoCandidatesImportModal: React.FC<ExpoCandidatesImportModalProps> = ({
  isOpen,
  onClose,
  examId,
  examTitle,
  examClassName,
  onImported,
}) => {
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [inputMode, setInputMode] = useState<"upload" | "paste">("upload");
  const [fileName, setFileName] = useState("");
  const [rawText, setRawText] = useState("");

  const [expoCampaign, setExpoCampaign] = useState(examTitle || "Expo / Olympiad");
  const [defaultClassName, setDefaultClassName] = useState(examClassName || "");
  const [defaultSectionName, setDefaultSectionName] = useState("A");
  const [distributePaperSets, setDistributePaperSets] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [importResult, setImportResult] =
    useState<ExpoCandidateImportResponse | null>(null);

  const parsed = useMemo(() => parseTabularStudentsText(rawText), [rawText]);

  const validationStats = useMemo(() => {
    let readyCount = 0;
    let missingCount = 0;
    for (const row of parsed.rows) {
      const hasName = Boolean((row.studentName || "").trim());
      if (hasName) readyCount += 1;
      else missingCount += 1;
    }
    return {
      total: parsed.rows.length,
      readyCount,
      missingCount,
      overLimit: parsed.rows.length > 500,
    };
  }, [parsed.rows]);

  const handleDownloadSampleCsv = () => {
    const sample = [
      "Student Name,Class,Section,Roll No,Admission No,Father Name,Guardian Mobile,Email,School Name,Gender,DOB",
      "Aarav Sharma,Class 8,A,101,,Rajesh Sharma,9876500001,rajesh@example.com,St. Xavier High School,Male,2013-08-15",
      "Diya Patel,Class 8,A,102,,Nilesh Patel,9876500002,nilesh@example.com,DPS Charkhi Dadri,Female,2013-11-04",
      "Rohan Verma,Class 8,A,103,EXP-2026-003,Suresh Verma,9876500003,,Navodaya Public School,Male,14/05/2014",
    ].join("\n");
    const blob = new Blob([sample], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "schooliq_expo_candidates_template.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setImportResult(null);

    try {
      const text = await readSpreadsheetFileToTabularText(file);
      setRawText(text);
    } catch (err: unknown) {
      setRawText("");
      toast.error(
        err instanceof Error ? err.message : "Failed to read uploaded spreadsheet file."
      );
    }
  };

  const handleReset = () => {
    setFileName("");
    setRawText("");
    setImportResult(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!examId) return;
    if (parsed.rows.length === 0) {
      toast.warning("Upload an .xlsx/.csv file or paste Expo registration rows first.");
      return;
    }
    if (parsed.rows.length > 500) {
      toast.error("Maximum 500 Expo candidates allowed per upload batch.");
      return;
    }
    if (validationStats.readyCount === 0) {
      toast.error("No valid rows found. Ensure Student Name column is present.");
      return;
    }

    setSubmitting(true);
    const res = await apiImportExpoCandidates(examId, {
      rows: parsed.rows as Array<Record<string, unknown>>,
      defaultClassName: defaultClassName.trim() || undefined,
      defaultSectionName: defaultSectionName.trim() || "A",
      expoCampaign: expoCampaign.trim() || examTitle,
      distributePaperSets,
      sourceLabel: expoCampaign.trim() || `${examTitle} (Expo Pool)`,
    });
    setSubmitting(false);

    if (!res.success) {
      toast.error(res.error || "Failed to import Expo candidates.");
      return;
    }

    setImportResult(res);
    toast.success(
      `Imported ${res.importedCount} Expo candidate(s) cleanly & assigned to "${examTitle}". Regular Admissions directory untouched.`
    );
    await onImported();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Upload Expo / External Candidates (Isolated Exam Pool)"
      description="Stored strictly in Examinations for OMR & Results — will NOT appear in Regular School Admissions or Student Directory."
      size="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3 py-2.5">
          <div className="flex items-center gap-2 text-indigo-950">
            <FileSpreadsheet className="h-4 w-4 shrink-0 text-indigo-600" />
            <span>
              <strong>Exam Isolated Mode:</strong> Candidates uploaded here get{" "}
              <code>EXP-</code> IDs, auto-assigned Paper Sets for{" "}
              <strong>{examTitle}</strong>, and stay completely separate from admitted students.
            </span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleDownloadSampleCsv}
            leftIcon={<Download className="h-3.5 w-3.5" />}
          >
            Download Expo Template
          </Button>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex rounded-lg bg-slate-100 p-0.5">
            <button
              type="button"
              onClick={() => setInputMode("upload")}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                inputMode === "upload"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Upload Excel / CSV File
            </button>
            <button
              type="button"
              onClick={() => setInputMode("paste")}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                inputMode === "paste"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Paste Excel / CSV Text
            </button>
          </div>
          {rawText ? (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 font-semibold text-rose-600 hover:underline"
            >
              <Trash2 className="h-3.5 w-3.5" /> Clear Sheet
            </button>
          ) : null}
        </div>

        {inputMode === "upload" ? (
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-indigo-200 bg-indigo-50/30 px-4 py-6 text-center transition hover:border-indigo-400 hover:bg-indigo-50/60">
            <Upload className="mb-2 h-6 w-6 text-indigo-600" />
            <span className="font-semibold text-slate-800">
              {fileName || "Click to upload Expo registration sheet (.xlsx or .csv)"}
            </span>
            <span className="mt-0.5 text-[11px] text-slate-500">
              Supports Student Name, Class, Roll No, Father Name, Mobile, Email, School Name, Gender, DOB (up to 500 rows)
            </span>
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.csv,.tsv,.txt,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
              onChange={(e) => void handleFileChange(e)}
              className="hidden"
            />
          </label>
        ) : (
          <textarea
            value={rawText}
            onChange={(e) => {
              setImportResult(null);
              setRawText(e.target.value);
            }}
            rows={5}
            placeholder={
              "Paste Expo registration rows from Excel / Google Sheets (header row required):\nStudent Name\tClass\tRoll No\tFather Name\tMobile\tSchool Name\nAarav Sharma\tClass 8\t101\tRajesh Sharma\t9876500001\tNavodaya School"
            }
            className="w-full rounded-xl border border-slate-200 p-3 font-mono text-[11px] outline-none focus:border-indigo-400"
          />
        )}

        <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 md:grid-cols-3">
          <div>
            <label className="mb-1 block font-semibold text-slate-700">
              Expo / Campaign Label
            </label>
            <input
              type="text"
              value={expoCampaign}
              onChange={(e) => setExpoCampaign(e.target.value)}
              placeholder="e.g., SHREE2027 Olympiad Expo"
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-indigo-400"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">
              Default Class (fallback)
            </label>
            <input
              type="text"
              value={defaultClassName}
              onChange={(e) => setDefaultClassName(e.target.value)}
              placeholder={examClassName || "Expo Participant"}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-indigo-400"
            />
          </div>
          <div className="flex flex-col justify-between gap-2">
            <div>
              <label className="mb-1 block font-semibold text-slate-700">
                Default Section
              </label>
              <input
                type="text"
                value={defaultSectionName}
                onChange={(e) => setDefaultSectionName(e.target.value)}
                placeholder="A"
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-indigo-400"
              />
            </div>
            <label className="inline-flex items-center gap-1.5 font-medium text-slate-700">
              <input
                type="checkbox"
                checked={distributePaperSets}
                onChange={(e) => setDistributePaperSets(e.target.checked)}
              />
              Auto-balance Sets (A/B/C/D)
            </label>
          </div>
        </div>

        {parsed.rows.length > 0 && !importResult ? (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-slate-800">
                Preview: {validationStats.total} row(s) detected ·{" "}
                <span className="text-emerald-700">{validationStats.readyCount} ready</span>
                {validationStats.missingCount > 0 ? (
                  <span className="ml-1.5 text-amber-700">
                    · {validationStats.missingCount} missing Name (will skip)
                  </span>
                ) : null}
              </span>
              {validationStats.overLimit ? (
                <span className="font-semibold text-rose-600">
                  Exceeds 500-row batch limit
                </span>
              ) : null}
            </div>

            <div className="max-h-52 overflow-auto rounded-lg border border-slate-200">
              <table className="w-full text-left text-[11px]">
                <thead className="sticky top-0 bg-slate-100 text-slate-700">
                  <tr>
                    <th className="px-2.5 py-1.5">#</th>
                    <th className="px-2.5 py-1.5">Candidate Name</th>
                    <th className="px-2.5 py-1.5">Class / School</th>
                    <th className="px-2.5 py-1.5">Roll / Reg ID</th>
                    <th className="px-2.5 py-1.5">Guardian / Mobile</th>
                    <th className="px-2.5 py-1.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {parsed.rows.slice(0, 50).map((r, idx) => {
                    const isReady = Boolean((r.studentName || "").trim());
                    return (
                      <tr key={idx} className={isReady ? "" : "bg-amber-50/70"}>
                        <td className="px-2.5 py-1.5 text-slate-400">{idx + 1}</td>
                        <td className="px-2.5 py-1.5 font-medium text-slate-900">
                          {r.studentName || <span className="text-rose-600">(Missing)</span>}
                        </td>
                        <td className="px-2.5 py-1.5">
                          {(r.className || defaultClassName || examClassName || "Expo").trim()}
                          {r.externalSchoolName ? ` · ${r.externalSchoolName}` : ""}
                        </td>
                        <td className="px-2.5 py-1.5 text-slate-600">
                          {r.rollNo || "-"} / {r.admissionNo || "EXP-Auto"}
                        </td>
                        <td className="px-2.5 py-1.5 text-slate-600">
                          {r.fatherName || "Parent"} · {r.guardianMobile || "-"}
                        </td>
                        <td className="px-2.5 py-1.5">
                          {isReady ? (
                            <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-700">
                              <CheckCircle2 className="h-3 w-3" /> Ready
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-1.5 py-0.5 font-semibold text-amber-800">
                              <AlertCircle className="h-3 w-3" /> Incomplete
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {importResult ? (
          <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold text-emerald-900">
                <Sparkles className="h-4 w-4 text-emerald-600" />
                <span>
                  Imported {importResult.importedCount} Expo candidate(s) &amp; assigned{" "}
                  {importResult.assignedToExamCount} to &quot;{importResult.examTitle}&quot;
                  {importResult.skippedCount > 0
                    ? ` · ${importResult.skippedCount} skipped`
                    : ""}
                </span>
              </div>
              <Button
                type="button"
                size="sm"
                onClick={onClose}
                className="bg-blue-600 text-white hover:bg-blue-700"
              >
                Generate QR OMR Sheets
              </Button>
            </div>
            {importResult.errors.length > 0 ? (
              <div className="max-h-36 overflow-auto rounded-lg border border-amber-200 bg-white p-2">
                <p className="mb-1 font-semibold text-amber-800">
                  Skipped Rows ({importResult.errors.length}):
                </p>
                <ul className="space-y-1 text-[11px] text-slate-700">
                  {importResult.errors.map((err, i) => (
                    <li key={i}>
                      <strong>Row {err.rowNumber}</strong> ({err.studentName}): {err.reason}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
          <Button type="button" variant="outline" onClick={onClose}>
            {importResult ? "Done" : "Cancel"}
          </Button>
          {!importResult ? (
            <Button
              type="submit"
              disabled={
                submitting ||
                validationStats.readyCount === 0 ||
                validationStats.overLimit
              }
              className="bg-indigo-600 text-white hover:bg-indigo-700"
              leftIcon={
                submitting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )
              }
            >
              {submitting
                ? "Importing Expo Batch..."
                : `Import ${validationStats.readyCount} Expo Candidate(s)`}
            </Button>
          ) : (
            <Button type="button" variant="outline" onClick={handleReset}>
              Upload Another Sheet
            </Button>
          )}
        </div>
      </form>
    </Modal>
  );
};

