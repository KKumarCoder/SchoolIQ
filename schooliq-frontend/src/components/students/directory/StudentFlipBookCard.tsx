"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Phone, User } from "lucide-react";
import { Student } from "@/types/students";

interface StudentFlipBookCardProps {
  student: Student;
  schoolName: string;
  schoolCode: string;
  schoolLogo?: string | null;
  onDisableClick: (student: Student) => void;
}

export const StudentFlipBookCard: React.FC<StudentFlipBookCardProps> = ({
  student,
  onDisableClick,
}) => {
  const router = useRouter();

  const primaryGuardian =
    student.guardians?.find((g) => g.isPrimaryContact) || student.guardians?.[0];
  const rawPhone = primaryGuardian?.mobile || student.emergencyContactNumber || "";
  const cleanPhone = rawPhone.replace(/\D/g, "");
  const parentEmail = primaryGuardian?.email || "";
  const waHref = cleanPhone
    ? `https://wa.me/${cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone}`
    : "";
  const attendancePct = student.attendance?.overallPercentage ?? 0;
  const isActive = student.status === "Active";

  const handleActionSelect = (action: string) => {
    if (!action) return;
    switch (action) {
      case "profile":
        router.push(`/students/${student.id}`);
        break;
      case "attendance":
        router.push("/students/attendance");
        break;
      case "report":
        router.push("/examination/cbse-report-studio");
        break;
      case "test-report":
        router.push("/examination/test-report-sheet");
        break;
      case "fee":
        router.push("/students/fees");
        break;
      case "id-card":
        router.push(`/academics/students/${student.id}/id-card`);
        break;
      case "leave":
        router.push("/students/leaves");
        break;
      case "whatsapp":
        if (waHref) window.open(waHref, "_blank", "noopener,noreferrer");
        break;
      case "email":
        if (parentEmail) window.location.href = `mailto:${parentEmail}`;
        break;
      case "disable":
        onDisableClick(student);
        break;
      default:
        break;
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs transition hover:border-blue-300 hover:shadow-sm dark:border-[#243456] dark:bg-[#111B30]">
      <div className="flex items-start gap-3">
        <div className="flex h-16 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-[#FDF6EC] dark:border-[#253456]">
          {student.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={student.avatarUrl}
              alt={student.fullName}
              className="h-full w-full object-cover object-top"
            />
          ) : (
            <User className="h-7 w-7 text-slate-300" />
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <p
            title={student.fullName}
            className="truncate text-xs font-extrabold uppercase text-slate-900 dark:text-white"
          >
            {student.fullName}
          </p>

          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`shrink-0 rounded-full border px-2 py-0.5 text-[9.5px] font-extrabold ${
                isActive
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                  : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
              }`}
            >
              {student.currentClass} · {student.currentSection}
            </span>
            <span className="text-[10.5px] font-bold text-slate-600 dark:text-slate-300">
              Adm: {student.admissionNumber}
              {student.currentRollNumber && student.currentRollNumber !== "—"
                ? ` · Roll: ${student.currentRollNumber}`
                : ""}
            </span>
          </div>

          <p className="flex items-center gap-1 truncate text-[10.5px] font-semibold text-slate-500 dark:text-slate-400">
            <Phone className="h-3 w-3 shrink-0 text-slate-400" />
            <span className="truncate">
              {student.fatherName ? `${student.fatherName} · ` : ""}
              {rawPhone || "No contact"}
            </span>
          </p>
        </div>
      </div>

      <div className="mt-3">
        <select
          value=""
          onChange={(e) => {
            const val = e.target.value;
            e.target.value = "";
            handleActionSelect(val);
          }}
          className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-700 outline-none transition focus:border-blue-500 dark:border-[#2A3B5F] dark:bg-[#0D1628] dark:text-slate-200"
        >
          <option value="">Quick Actions...</option>
          <option value="profile">Full Profile &amp; Contact Info</option>
          <option value="attendance">Attendance ({attendancePct}%)</option>
          <option value="report">CBSE Report Card</option>
          <option value="test-report">Test Report Sheet</option>
          <option value="fee">Fee Status &amp; Ledger</option>
          <option value="id-card">Student ID Card</option>
          <option value="leave">Leave Applications</option>
          {waHref && <option value="whatsapp">WhatsApp Parent ({rawPhone})</option>}
          {parentEmail && <option value="email">Email Parent ({parentEmail})</option>}
          <option value="disable">{isActive ? "Disable / Move to Trash" : "Manage Status"}</option>
        </select>
      </div>
    </div>
  );
};
