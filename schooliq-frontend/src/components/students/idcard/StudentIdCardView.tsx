"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Printer, ShieldCheck, ScanLine, Sparkles } from "lucide-react";
import { Student } from "@/types/students";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { QRCodeImage } from "@/components/common/QRCodeImage";

interface StudentIdCardViewProps {
  student: Student;
}

export const StudentIdCardView: React.FC<StudentIdCardViewProps> = ({
  student,
}) => {
  const [photoFailed, setPhotoFailed] = React.useState(false);

  const primaryGuardian =
    student.guardians.find((g) => g.isPrimaryContact) || student.guardians[0];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Top Header */}
      <PageHeader
        title={`Student Identity Card — ${student.fullName}`}
        subtitle="Official biometric & QR-enabled student identity card with verified permanent admission record."
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Academics", href: "/academics" },
          { label: "Students", href: "/academics/students" },
          { label: student.fullName, href: `/academics/students/${student.id}` },
          { label: "ID Card" },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <Button
              href={`/academics/students/${student.id}`}
              variant="outline"
              size="sm"
              leftIcon={<ArrowLeft className="h-4 w-4" />}
            >
              Back to Profile
            </Button>
            <Link
              href={`/attendance/kiosk?autoScan=${encodeURIComponent(student.admissionNumber)}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100 border border-teal-200 text-xs font-bold transition-colors shadow-2xs"
            >
              <ScanLine className="h-4 w-4 text-[#00BFA6]" />
              <span>Test Scan at Kiosk</span>
            </Link>
            <Button
              variant="primary"
              size="sm"
              onClick={handlePrint}
              leftIcon={<Printer className="h-4 w-4" />}
            >
              Print ID Card
            </Button>
          </div>
        }
      />

      {/* Hardware Integration Notice */}
      <div className="p-3 bg-blue-50/80 border border-blue-200/80 rounded-xl flex items-center justify-between text-xs text-blue-900 shadow-2xs">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
          <span>
            <strong>Hardware Ready:</strong> This QR Code is formatted for instant headcount on{" "}
            <strong>Posiflow T-6900 2D Scanner</strong> &amp; <strong>Realtime Pro 304 Mini</strong> face terminals.
          </span>
        </div>
        <span className="hidden sm:inline-flex items-center gap-1 font-mono text-[11px] bg-white px-2 py-0.5 rounded border border-blue-200 text-blue-800">
          <Sparkles className="w-3 h-3 text-amber-500" />
          Code: {student.admissionNumber}
        </span>
      </div>

      {/* Two-Sided Printable Cards Display */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center justify-center py-4">
        {/* CARD FRONT */}
        <div className="flex flex-col items-center">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            Front Side (PVC Card)
          </span>

          <div className="w-[320px] h-[490px] rounded-2xl bg-[#081B4B] text-white shadow-2xl overflow-hidden flex flex-col justify-between border border-slate-700/60 relative">
            {/* Top School Branding Header */}
            <div className="bg-gradient-to-r from-[#051336] via-[#0B2564] to-[#0084FF] px-4 py-3 text-center border-b border-white/10">
              <div className="flex items-center justify-center gap-1.5">
                <span className="text-xs font-black tracking-widest text-teal-300">
                  ANVAYROBO
                </span>
                <span className="text-[10px] text-slate-300">GLOBAL ACADEMY</span>
              </div>
              <p className="text-[9.5px] text-slate-300 uppercase tracking-wider mt-0.5">
                CBSE Affiliated • Session {student.currentSession}
              </p>
            </div>

            {/* Middle Section: Photo & Identity */}
            <div className="px-5 py-2.5 text-center flex flex-col items-center flex-1 justify-center space-y-2.5">
              {/* Photo Frame */}
              <div className="h-24 w-22 rounded-xl bg-gradient-to-tr from-teal-400 to-blue-500 p-[2px] shadow-lg">
                <div className="h-full w-full rounded-xl bg-slate-900 flex flex-col items-center justify-center font-bold text-lg text-teal-200 overflow-hidden">
                  {student.avatarUrl && !photoFailed ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={student.avatarUrl}
                      alt={student.fullName}
                      onError={() => setPhotoFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <>
                      <span>
                        {student.firstName[0]}
                        {student.lastName[0]}
                      </span>
                      <span className="text-[8px] font-normal text-slate-400 mt-0.5">
                        STUDENT
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Student Name */}
              <div>
                <h3 className="font-bold text-base text-white tracking-wide uppercase">
                  {student.fullName}
                </h3>
                <span className="inline-block mt-0.5 px-2.5 py-0.5 rounded-full bg-teal-400/20 text-teal-300 font-mono text-[11px] font-bold border border-teal-400/30">
                  {student.admissionNumber}
                </span>
              </div>

              {/* Placement Details Table */}
              <div className="w-full bg-white/[0.06] rounded-xl p-2.5 text-xs text-left grid grid-cols-2 gap-y-1.5 gap-x-2 border border-white/10">
                <div>
                  <span className="text-[10px] text-slate-400 block">Class:</span>
                  <span className="font-semibold text-white">
                    {student.currentClass} - {student.currentSection}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Roll No:</span>
                  <span className="font-semibold text-white">
                    #{student.currentRollNumber}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Blood Group:</span>
                  <span className="font-bold text-rose-400">
                    {student.bloodGroup}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">House:</span>
                  <span className="font-semibold text-teal-300 truncate block">
                    {student.house.split(" ")[0]}
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom Bar: Real Scannable QR Code */}
            <div className="bg-[#051336] px-4 py-2 text-center border-t border-white/10 flex items-center justify-between text-xs">
              <div className="text-left">
                <span className="text-[8.5px] text-slate-400 uppercase tracking-wider block">
                  Emergency SOS
                </span>
                <span className="font-mono text-[11px] text-white font-bold">
                  {student.emergencyContactNumber}
                </span>
                <span className="text-[8px] text-teal-400 block font-mono mt-0.5">
                  Posiflow T-6900 Ready
                </span>
              </div>
              <div className="p-1 bg-white rounded-lg shadow-sm">
                <QRCodeImage
                  value={student.admissionNumber}
                  size={52}
                  darkColor="#081B4B"
                  lightColor="#FFFFFF"
                  alt={`QR Code for ${student.admissionNumber}`}
                />
              </div>
            </div>
          </div>
        </div>

        {/* CARD BACK */}
        <div className="flex flex-col items-center">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            Back Side (Scanner &amp; Guardian Info)
          </span>

          <div className="w-[320px] h-[490px] rounded-2xl bg-white text-slate-900 shadow-2xl overflow-hidden flex flex-col justify-between border border-slate-300 relative">
            {/* Top Warning */}
            <div className="bg-slate-100 px-4 py-2 border-b border-slate-200 text-center">
              <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider">
                Official Student Identity Card
              </span>
            </div>

            {/* Back Information Details */}
            <div className="px-5 py-3 text-xs space-y-2.5 flex-1">
              {/* High Density Scannable QR Section */}
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between gap-3">
                <div className="flex-1">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500 block">
                    Headcount Scannable QR
                  </span>
                  <p className="font-mono font-bold text-slate-900 text-[11px] mt-0.5">
                    {student.admissionNumber}
                  </p>
                  <p className="text-[8.5px] text-teal-700 font-semibold mt-0.5">
                    ✔ Realtime Pro 304 &amp; Posiflow Sync
                  </p>
                </div>
                <div className="p-1 bg-white border border-slate-300 rounded-lg shadow-2xs">
                  <QRCodeImage
                    value={student.admissionNumber}
                    size={64}
                    darkColor="#081B4B"
                    lightColor="#FFFFFF"
                    alt={`High-res QR for ${student.admissionNumber}`}
                  />
                </div>
              </div>

              <div>
                <span className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400 block">
                  Father / Guardian
                </span>
                <p className="font-semibold text-slate-900 mt-0.5">
                  {primaryGuardian?.name}
                </p>
                <p className="text-[11px] text-slate-600 font-mono">
                  {primaryGuardian?.mobile}
                </p>
              </div>

              <div>
                <span className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400 block">
                  Residential Address
                </span>
                <p className="text-slate-700 leading-snug mt-0.5 text-[10.5px]">
                  {student.address.residentialAddress}, {student.address.city},{" "}
                  {student.address.state} - {student.address.pincode}
                </p>
              </div>

              <div className="pt-1.5 border-t border-slate-100 space-y-0.5">
                <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block">
                  Terms &amp; Conditions
                </span>
                <p className="text-[8.5px] text-slate-500 leading-tight">
                  1. Non-transferable; property of ANVAYROBO Global Academy.
                </p>
                <p className="text-[8.5px] text-slate-500 leading-tight">
                  2. If found, please return to Sector 78 Campus.
                </p>
              </div>

              {/* Principal Signature */}
              <div className="pt-2 flex items-end justify-between border-t border-slate-200">
                <div className="text-[8.5px] text-slate-400">
                  UDISE: 09100405201<br />
                  Valid: Mar 2027
                </div>
                <div className="text-center">
                  <div className="h-6 flex items-end justify-center font-serif italic text-slate-700 font-bold text-xs">
                    Dr. R. K. Mehra
                  </div>
                  <span className="text-[8px] font-bold uppercase tracking-wider text-slate-600 block border-t border-slate-400 pt-0.5">
                    Authorized Signatory
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom Strip */}
            <div className="bg-[#081B4B] px-4 py-1.5 text-center text-white text-[9.5px]">
              <span>Powered by SchoolIQ • Biometric OS</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
