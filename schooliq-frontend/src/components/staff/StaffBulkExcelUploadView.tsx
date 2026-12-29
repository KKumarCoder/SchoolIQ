"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Loader2,
  RotateCcw,
  Trash2,
  Upload,
} from "lucide-react";
import { StaffNav } from "@/components/staff/StaffNav";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";
import { readSpreadsheetFileToTabularText } from "@/lib/studentSpreadsheetParser";

type ParsedStaffRow = {
  id: string;
  employeeCode: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  designation: string;
  department: string;
  employmentType: string;
  joiningDate: string;
  monthlySalary: string;
  address: string;
  valid: boolean;
  reason?: string;
};

const VALID_ROLES = new Set([
  "TEACHER",
  "PRINCIPAL",
  "VICE_PRINCIPAL",
  "FEE_ACCOUNTANT",
  "RECEPTIONIST",
  "LIBRARIAN",
  "LAB_ASSISTANT",
  "DRIVER",
  "STAFF",
]);

function normalizeRole(raw: string): string {
  const upper = raw.trim().toUpperCase().replace(/[\s-]+/g, "_");
  if (VALID_ROLES.has(upper)) return upper;
  if (upper.includes("TEACH") || upper.includes("PRT") || upper.includes("TGT") || upper.includes("PGT")) {
    return "TEACHER";
  }
  if (upper.includes("ACCOUNT")) return "FEE_ACCOUNTANT";
  if (upper.includes("PRINC")) return "PRINCIPAL";
  if (upper.includes("RECEP")) return "RECEPTIONIST";
  if (upper.includes("LIB")) return "LIBRARIAN";
  if (upper.includes("LAB")) return "LAB_ASSISTANT";
  if (upper.includes("DRIV")) return "DRIVER";
  return "TEACHER";
}

function pickCol(row: Record<string, unknown>, keys: string[]): string {
  const entries = Object.entries(row);
  for (const k of keys) {
    const target = k.toLowerCase().replace(/[^a-z0-9]/g, "");
    const found = entries.find(
      ([col]) => col.toLowerCase().replace(/[^a-z0-9]/g, "") === target
    );
    if (found && found[1] !== null && found[1] !== undefined) {
      const val = String(found[1]).trim();
      if (val) return val;
    }
  }
  return "";
}

export const StaffBulkExcelUploadView: React.FC = () => {
  const { success, error: showError } = useToast();
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [rows, setRows] = useState<ParsedStaffRow[]>([]);
  const [fileName, setFileName] = useState("");
  const [importing, setImporting] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [summary, setSummary] = useState<{
    imported: number;
    skipped: number;
    failed: number;
  } | null>(null);

  const handleDownloadTemplate = () => {
    const headers = [
      "Staff ID",
      "Full Name",
      "Email",
      "Mobile",
      "Role",
      "Designation",
      "Department",
      "Employment Type",
      "Joining Date",
      "Monthly Salary",
      "Address",
    ];
    const sampleRows = [
      [
        "EMP-101",
        "Ramesh Sharma",
        "ramesh.sharma@school.edu",
        "9876543210",
        "TEACHER",
        "PGT Mathematics",
        "Mathematics",
        "FULL_TIME",
        "2026-04-01",
        "42000",
        "Sector 14 Gurugram",
      ],
      [
        "EMP-102",
        "Sunita Verma",
        "sunita.verma@school.edu",
        "9876501234",
        "TEACHER",
        "PRT English",
        "English",
        "FULL_TIME",
        "2026-04-01",
        "30000",
        "Model Town",
      ],
    ];
    const csv = [headers, ...sampleRows]
      .map((line) => line.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Staff_Bulk_Import_Template.csv";
    a.click();
    URL.revokeObjectURL(url);
    success("Sample Staff template downloaded!");
  };

  const handleFileChange = async (file: File) => {
    try {
      const tabularText = await readSpreadsheetFileToTabularText(file);
      const lines = tabularText
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length < 2) {
        showError("Spreadsheet has no data rows.");
        return;
      }
      const sep = lines[0].includes("\t") ? "\t" : ",";
      const splitLine = (line: string) =>
        line.split(sep).map((cell) => cell.trim().replace(/^"|"$/g, ""));
      const headerCols = splitLine(lines[0]);
      const jsonRows: Array<Record<string, unknown>> = lines.slice(1).map((line) => {
        const vals = splitLine(line);
        const obj: Record<string, unknown> = {};
        headerCols.forEach((h, i) => {
          obj[h] = vals[i] ?? "";
        });
        return obj;
      });

      const parsed: ParsedStaffRow[] = jsonRows.map((raw, idx) => {
        const name = pickCol(raw, ["Full Name", "Name", "Staff Name", "Employee Name"]);
        const email = pickCol(raw, ["Email", "Email ID", "Mail"]);
        const phone = pickCol(raw, ["Mobile", "Phone", "Contact", "Mobile No"]);
        const code =
          pickCol(raw, ["Staff ID", "Employee Code", "Emp ID", "Code", "ID"]) ||
          `EMP-${String(idx + 1).padStart(3, "0")}`;
        const rawRole = pickCol(raw, ["Role", "Category", "Staff Role"]);
        const designation =
          pickCol(raw, ["Designation", "Post", "Title"]) || rawRole || "Teacher";
        const department = pickCol(raw, ["Department", "Dept"]) || "Academics";
        const employmentType = pickCol(raw, ["Employment Type", "Type"]) || "FULL_TIME";
        const joiningDate = pickCol(raw, ["Joining Date", "DOJ"]);
        const monthlySalary = pickCol(raw, ["Monthly Salary", "Salary", "Basic Pay"]);
        const address = pickCol(raw, ["Address", "City"]);

        const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        const valid = Boolean(name) && emailOk;
        const reason = !name
          ? "Missing Name"
          : !email
            ? "Missing Email"
            : !emailOk
              ? "Invalid Email"
              : undefined;

        return {
          id: `row-${idx}-${Date.now()}`,
          employeeCode: code,
          name,
          email,
          phone,
          role: normalizeRole(rawRole || designation),
          designation,
          department,
          employmentType,
          joiningDate,
          monthlySalary,
          address,
          valid,
          reason,
        };
      });

      setRows(parsed);
      setFileName(file.name);
      setSummary(null);
      success(`Parsed ${parsed.length} row(s) from ${file.name}`);
    } catch {
      showError("Could not parse the Excel/CSV file.");
    }
  };

  const validRows = useMemo(() => rows.filter((r) => r.valid), [rows]);

  const handleImportAll = async () => {
    if (validRows.length === 0) {
      showError("No valid staff rows to import.");
      return;
    }

    setImporting(true);
    setProgress({ done: 0, total: validRows.length });

    let imported = 0;
    let skipped = 0;
    let failed = 0;

    for (let i = 0; i < validRows.length; i += 1) {
      const r = validRows[i];
      try {
        const res = await fetch("/api/school/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: r.name,
            email: r.email,
            role: r.role,
            designation: r.designation,
            sendOnboardingEmail: false,
            assignedScope: {
              employeeId: r.employeeCode,
              employeeCode: r.employeeCode,
              department: r.department,
              employmentType: r.employmentType,
              phone: r.phone,
              joiningDate: r.joiningDate,
              address: r.address,
              ...(r.monthlySalary && Number.isFinite(Number(r.monthlySalary))
                ? { monthlySalary: Number(r.monthlySalary) }
                : {}),
            },
          }),
        });
        if (res.ok) {
          imported += 1;
        } else if (res.status === 409) {
          skipped += 1;
        } else {
          failed += 1;
        }
      } catch {
        failed += 1;
      }
      setProgress({ done: i + 1, total: validRows.length });
    }

    setImporting(false);
    setSummary({ imported, skipped, failed });
    if (imported > 0) {
      success(`Imported ${imported} staff member(s) into Human Resource!`);
    } else if (skipped > 0 && failed === 0) {
      success(`All ${skipped} staff member(s) already exist in ERP (skipped).`);
    } else {
      showError(`Import completed with ${failed} error(s).`);
    }
  };

  return (
    <div className="space-y-5">
      <StaffNav />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-emerald-600" />
            Bulk Staff Excel Upload
          </h1>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Import teachers &amp; staff in bulk from Excel (.xlsx / .xls) or CSV with automatic validation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleDownloadTemplate}
            leftIcon={<Download className="h-4 w-4" />}
          >
            Download Sample Excel
          </Button>
          {rows.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setRows([]);
                setFileName("");
                setSummary(null);
              }}
              leftIcon={<RotateCcw className="h-4 w-4" />}
            >
              Reset
            </Button>
          )}
        </div>
      </div>

      {/* Upload Box */}
      <Card className="border-2 border-dashed border-slate-300 bg-white p-6 text-center dark:border-[#2A3B5F] dark:bg-[#111B30]">
        <input
          ref={fileRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void handleFileChange(f);
            e.target.value = "";
          }}
        />
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
          <Upload className="h-6 w-6" />
        </div>
        <p className="mt-3 text-sm font-extrabold text-slate-900 dark:text-white">
          {fileName ? `Loaded: ${fileName}` : "Select Staff Excel / CSV File"}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Required columns: <strong>Full Name</strong>, <strong>Email</strong> · Optional:{" "}
          <strong>Staff ID</strong>, Mobile, Role, Designation, Department, Salary
        </p>
        <div className="mt-4">
          <Button
            size="sm"
            onClick={() => fileRef.current?.click()}
            leftIcon={<FileSpreadsheet className="h-4 w-4" />}
          >
            Choose Excel / CSV File
          </Button>
        </div>
      </Card>

      {/* Summary Banner */}
      {summary && (
        <Card className="border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-500/30 dark:bg-emerald-500/10">
          <div className="flex flex-wrap items-center gap-4 text-xs font-extrabold">
            <span className="text-emerald-700 dark:text-emerald-300">
              Imported: {summary.imported}
            </span>
            <span className="text-amber-700 dark:text-amber-300">
              Already Existed (Skipped): {summary.skipped}
            </span>
            <span className="text-rose-700 dark:text-rose-300">Failed: {summary.failed}</span>
          </div>
        </Card>
      )}

      {/* Preview Table */}
      {rows.length > 0 && (
        <Card className="overflow-hidden border border-slate-200 bg-white dark:border-[#243456] dark:bg-[#111B30]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/70 px-4 py-3 dark:border-[#243456] dark:bg-[#0D1628]">
            <div className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
              Preview ({rows.length} rows ·{" "}
              <span className="text-emerald-600">{validRows.length} valid</span>)
            </div>
            <Button
              size="sm"
              disabled={importing || validRows.length === 0}
              onClick={() => void handleImportAll()}
              leftIcon={
                importing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )
              }
            >
              {importing
                ? `Importing ${progress.done}/${progress.total}...`
                : `Import ${validRows.length} Valid Staff`}
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[10.5px] font-extrabold uppercase tracking-wider text-slate-500 dark:border-[#243456] dark:bg-[#0B1222]">
                  <th className="px-3 py-2.5">Staff ID</th>
                  <th className="px-3 py-2.5">Name</th>
                  <th className="px-3 py-2.5">Email</th>
                  <th className="px-3 py-2.5">Mobile</th>
                  <th className="px-3 py-2.5">Designation</th>
                  <th className="px-3 py-2.5">Department</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#243456]">
                {rows.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70 dark:hover:bg-[#16223D]">
                    <td className="px-3 py-2 font-mono font-bold">{r.employeeCode}</td>
                    <td className="px-3 py-2 font-bold text-slate-900 dark:text-white">
                      {r.name || "—"}
                    </td>
                    <td className="px-3 py-2 text-slate-600 dark:text-slate-300">
                      {r.email || "—"}
                    </td>
                    <td className="px-3 py-2">{r.phone || "—"}</td>
                    <td className="px-3 py-2">{r.designation}</td>
                    <td className="px-3 py-2">{r.department}</td>
                    <td className="px-3 py-2">
                      {r.valid ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700">
                          <CheckCircle2 className="h-3 w-3" /> Ready
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-extrabold text-rose-700">
                          <AlertTriangle className="h-3 w-3" /> {r.reason}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-right">
                      <button
                        type="button"
                        onClick={() => setRows((prev) => prev.filter((x) => x.id !== r.id))}
                        className="text-slate-400 hover:text-rose-500"
                        title="Remove row"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};
