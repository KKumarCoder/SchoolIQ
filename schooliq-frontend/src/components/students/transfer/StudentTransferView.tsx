"use client";

import React, { useState } from "react";
import { FileText, Printer } from "lucide-react";
import { MOCK_STUDENTS, MOCK_SAMPLE_TC } from "@/data/students/mockData";
import { TransferCertificate } from "@/types/students";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { StudentsNav } from "../StudentsNav";

export const StudentTransferView: React.FC = () => {
  const [selectedStudentId, setSelectedStudentId] = useState(
    MOCK_STUDENTS[0]?.id || ""
  );
  const [tcData, setTcData] = useState<TransferCertificate>(MOCK_SAMPLE_TC);
  const [isDuesCleared, setIsDuesCleared] = useState(true);
  const [isGenerated, setIsGenerated] = useState(false);

  const activeStudent =
    MOCK_STUDENTS.find((s) => s.id === selectedStudentId) || MOCK_STUDENTS[0];

  if (!activeStudent) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Student Transfer & Certificate (TC) Hub"
          subtitle="Process formal student withdrawals, dues verification, and issue official school Transfer Certificates."
        />
        <StudentsNav />
        <Card className="p-10 text-center text-xs text-slate-500">
          No enrolled student records found in the backend database for this school yet.
        </Card>
      </div>
    );
  }

  const handleGenerateTC = (e: React.FormEvent) => {
    e.preventDefault();
    setTcData((prev) => ({
      ...prev,
      studentName: activeStudent.fullName,
      admissionNumber: activeStudent.admissionNumber,
      classLastStudied: activeStudent.currentClass,
      issueDate: new Date().toISOString().slice(0, 10),
    }));
    setIsGenerated(true);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Student Transfer & Certificate (TC) Hub"
        subtitle="Process formal student withdrawals, dues verification, and issue official school Transfer Certificates."
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Academics", href: "/academics" },
          { label: "Students", href: "/academics/students" },
          { label: "Transfer & TC" },
        ]}
        actions={
          isGenerated ? (
            <Button
              variant="primary"
              size="sm"
              onClick={handlePrint}
              leftIcon={<Printer className="h-4 w-4" />}
            >
              Print Official Certificate
            </Button>
          ) : undefined
        }
      />

      {/* Subnav */}
      <StudentsNav />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Form: Withdrawal & TC Requisition Form */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="p-5 bg-white border border-slate-200/80 shadow-xs space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">
                Initiate Transfer / Withdrawal Request
              </h3>
              <p className="text-xs text-slate-500">
                Verify student eligibility, dues clearance, and destination school.
              </p>
            </div>

            <form onSubmit={handleGenerateTC} className="space-y-4 text-xs">
              {/* Select Student */}
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Select Enrolled Student
                </label>
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-hidden focus:border-blue-500"
                >
                  {MOCK_STUDENTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.fullName} ({s.admissionNumber}) - {s.currentClass}
                    </option>
                  ))}
                </select>
              </div>

              {/* Reason for Leaving */}
              <Select
                label="Reason for Leaving School"
                value={tcData.reasonForLeaving}
                onChange={(e) =>
                  setTcData((prev) => ({
                    ...prev,
                    reasonForLeaving: e.target.value,
                  }))
                }
              >
                <option value="Parent Relocation">Parent Relocation</option>
                <option value="Change of Board / Curriculum">
                  Change of Board / Curriculum
                </option>
                <option value="Admission to Higher Secondary College">
                  Admission to Higher Secondary College
                </option>
                <option value="Personal / Domestic Reasons">
                  Personal / Domestic Reasons
                </option>
              </Select>

              {/* Conduct */}
              <Select
                label="General Conduct & Character"
                value={tcData.generalConduct}
                onChange={(e) =>
                  setTcData((prev) => ({
                    ...prev,
                    generalConduct: e.target.value,
                  }))
                }
              >
                <option value="Exemplary">Exemplary</option>
                <option value="Very Good">Very Good</option>
                <option value="Good">Good</option>
                <option value="Satisfactory">Satisfactory</option>
              </Select>

              {/* Date of Issue */}
              <Input
                label="Issue Date"
                type="date"
                value={tcData.issueDate}
                onChange={(e) =>
                  setTcData((prev) => ({ ...prev, issueDate: e.target.value }))
                }
              />

              {/* Dues Clearance Verification */}
              <div className="p-3 bg-amber-50/70 border border-amber-200/80 rounded-xl space-y-2">
                <span className="font-bold text-amber-900 block text-xs">
                  Mandatory Clearance Check
                </span>
                <label className="flex items-start gap-2 text-xs text-amber-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isDuesCleared}
                    onChange={(e) => setIsDuesCleared(e.target.checked)}
                    className="mt-0.5 rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span>
                    Accounts, Library, Laboratory, and Sports kit clearances verified. No outstanding financial dues.
                  </span>
                </label>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="sm"
                className="w-full text-xs"
                disabled={!isDuesCleared}
                leftIcon={<FileText className="h-4 w-4" />}
              >
                Generate Official TC Preview
              </Button>
            </form>
          </Card>
        </div>

        {/* Right Preview: Official Printable Certificate */}
        <div className="lg:col-span-7">
          <Card className="p-8 bg-white border border-slate-300 shadow-md printable-certificate relative font-serif">
            {/* Watermark / Seal Effect */}
            <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none select-none">
              <span className="text-9xl font-bold tracking-widest uppercase">
                SCHOOLIQ
              </span>
            </div>

            {/* School Header */}
            <div className="text-center border-b-2 border-slate-900 pb-4 mb-6 relative z-10">
              <h2 className="text-2xl font-bold text-slate-900 tracking-wide">
                ANVAYROBO GLOBAL ACADEMY
              </h2>
              <p className="text-xs font-sans text-slate-600 uppercase tracking-widest mt-1">
                Affiliated to Central Board of Secondary Education (CBSE), New Delhi
              </p>
              <div className="flex items-center justify-center gap-6 text-[11px] font-sans text-slate-500 mt-1">
                <span>Affiliation No.: 2130889</span>
                <span>•</span>
                <span>School Code: 60412</span>
                <span>•</span>
                <span>UDISE No.: 09100405201</span>
              </div>

              <div className="mt-3 inline-block bg-slate-900 text-white font-sans text-xs px-4 py-1 uppercase tracking-widest font-bold rounded-sm">
                TRANSFER CERTIFICATE
              </div>
            </div>

            {/* Certificate Meta */}
            <div className="flex items-center justify-between text-xs font-sans border-b border-slate-200 pb-3 mb-4">
              <div>
                <span className="text-slate-500">TC Number:</span>{" "}
                <span className="font-bold font-mono text-slate-900">
                  {tcData.tcNumber}
                </span>
              </div>
              <div>
                <span className="text-slate-500">Admission No.:</span>{" "}
                <span className="font-bold font-mono text-slate-900">
                  {activeStudent.admissionNumber}
                </span>
              </div>
              <div>
                <span className="text-slate-500">Book No.:</span>{" "}
                <span className="font-mono text-slate-900">14/2026</span>
              </div>
            </div>

            {/* Formal Certificate Points */}
            <div className="space-y-2.5 text-xs text-slate-800 leading-relaxed">
              <div className="flex items-baseline">
                <span className="w-6 shrink-0 font-sans font-semibold">1.</span>
                <span className="w-56 shrink-0 text-slate-600">
                  Name of the Pupil:
                </span>
                <span className="font-bold underline decoration-dotted uppercase tracking-wider text-slate-950">
                  {activeStudent.fullName}
                </span>
              </div>

              <div className="flex items-baseline">
                <span className="w-6 shrink-0 font-sans font-semibold">2.</span>
                <span className="w-56 shrink-0 text-slate-600">
                  Father&apos;s / Guardian&apos;s Name:
                </span>
                <span className="font-semibold underline decoration-dotted text-slate-900">
                  {activeStudent.guardians[0]?.name || "N/A"}
                </span>
              </div>

              <div className="flex items-baseline">
                <span className="w-6 shrink-0 font-sans font-semibold">3.</span>
                <span className="w-56 shrink-0 text-slate-600">
                  Mother&apos;s Name:
                </span>
                <span className="font-semibold underline decoration-dotted text-slate-900">
                  {activeStudent.guardians[1]?.name || "Bhavna Patel"}
                </span>
              </div>

              <div className="flex items-baseline">
                <span className="w-6 shrink-0 font-sans font-semibold">4.</span>
                <span className="w-56 shrink-0 text-slate-600">Nationality:</span>
                <span className="font-semibold">{activeStudent.nationality}</span>
              </div>

              <div className="flex items-baseline">
                <span className="w-6 shrink-0 font-sans font-semibold">5.</span>
                <span className="w-56 shrink-0 text-slate-600">
                  Date of First Admission in School:
                </span>
                <span className="font-semibold">
                  {activeStudent.admissionDate} in {activeStudent.currentClass}
                </span>
              </div>

              <div className="flex items-baseline">
                <span className="w-6 shrink-0 font-sans font-semibold">6.</span>
                <span className="w-56 shrink-0 text-slate-600">
                  Date of Birth (in figures):
                </span>
                <span className="font-semibold">{activeStudent.dateOfBirth}</span>
              </div>

              <div className="flex items-baseline">
                <span className="w-6 shrink-0 font-sans font-semibold">7.</span>
                <span className="w-56 shrink-0 text-slate-600">
                  Class in which pupil last studied:
                </span>
                <span className="font-bold">{activeStudent.currentClass}</span>
              </div>

              <div className="flex items-baseline">
                <span className="w-6 shrink-0 font-sans font-semibold">8.</span>
                <span className="w-56 shrink-0 text-slate-600">
                  School / Board Annual Examination:
                </span>
                <span className="font-semibold">
                  {tcData.annualExamStatus}
                </span>
              </div>

              <div className="flex items-baseline">
                <span className="w-6 shrink-0 font-sans font-semibold">9.</span>
                <span className="w-56 shrink-0 text-slate-600">
                  Qualified for Promotion to Next Class:
                </span>
                <span className="font-bold text-emerald-800">
                  {tcData.qualifiedForPromotion ? "Yes, Qualified" : "No"}
                </span>
              </div>

              <div className="flex items-baseline">
                <span className="w-6 shrink-0 font-sans font-semibold">10.</span>
                <span className="w-56 shrink-0 text-slate-600">
                  Month up to which school dues paid:
                </span>
                <span className="font-semibold text-slate-900">
                  {tcData.duesPaidUpTo}
                </span>
              </div>

              <div className="flex items-baseline">
                <span className="w-6 shrink-0 font-sans font-semibold">11.</span>
                <span className="w-56 shrink-0 text-slate-600">
                  Total Working Days / Days Attended:
                </span>
                <span className="font-semibold">
                  {activeStudent.attendance.attendedDays} /{" "}
                  {activeStudent.attendance.totalWorkingDays} days
                </span>
              </div>

              <div className="flex items-baseline">
                <span className="w-6 shrink-0 font-sans font-semibold">12.</span>
                <span className="w-56 shrink-0 text-slate-600">
                  General Conduct:
                </span>
                <span className="font-bold text-slate-900">
                  {tcData.generalConduct}
                </span>
              </div>

              <div className="flex items-baseline">
                <span className="w-6 shrink-0 font-sans font-semibold">13.</span>
                <span className="w-56 shrink-0 text-slate-600">
                  Reason for leaving the school:
                </span>
                <span className="font-semibold text-slate-900">
                  {tcData.reasonForLeaving}
                </span>
              </div>

              <div className="flex items-baseline">
                <span className="w-6 shrink-0 font-sans font-semibold">14.</span>
                <span className="w-56 shrink-0 text-slate-600">
                  Date of Certificate Issue:
                </span>
                <span className="font-semibold">{tcData.issueDate}</span>
              </div>
            </div>

            {/* Signatures & Seal Section */}
            <div className="mt-12 pt-8 border-t border-slate-200 grid grid-cols-3 gap-4 text-center font-sans text-xs text-slate-700">
              <div>
                <div className="h-10 flex items-end justify-center font-serif italic text-slate-400">
                  Shalini Saxena
                </div>
                <div className="border-t border-slate-400 pt-1 font-semibold">
                  Class Teacher
                </div>
              </div>

              <div className="flex flex-col items-center">
                <div className="h-12 w-12 rounded-full border-2 border-slate-300 flex items-center justify-center text-[9px] font-bold uppercase text-slate-400 mb-1">
                  SEAL
                </div>
                <div className="border-t border-slate-400 w-full pt-1 font-semibold">
                  School Registrar
                </div>
              </div>

              <div>
                <div className="h-10 flex items-end justify-center font-serif italic text-slate-800 font-bold">
                  Dr. R. K. Mehra
                </div>
                <div className="border-t border-slate-400 pt-1 font-semibold">
                  Principal
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
