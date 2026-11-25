"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  User,
  Users,
  Plus,
  Save,
  Printer,
  RotateCcw,
  CheckCircle2,
  School,
  Bus,
  MapPin,
  HeartPulse,
  CreditCard,
  Camera,
  FileCheck,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Modal } from "@/components/ui/Modal";
import { ErpQuickNav } from "@/components/common/ErpQuickNav";
import { Student } from "@/types/students";
import { saveTenantStudent } from "@/services/tenantDataStore";

const ACADEMIC_MONTHS = [
  "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar"
];

export const DirectAdmissionFormView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"main" | "parent" | "other" | "docs" | "medical">("main");
  const [hasPhoto, setHasPhoto] = useState(true);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [generatedAdmNo, setGeneratedAdmNo] = useState("");
  const [createdStudentId, setCreatedStudentId] = useState("");

  // Sibling details modal
  const [showSiblingModal, setShowSiblingModal] = useState(false);
  const [siblings, setSiblings] = useState<Array<{ name: string; father: string; class: string; admNo: string }>>([
    { name: "Meera Sharma", father: "Rajesh Sharma", class: "Class 7-B", admNo: "ADM-2023-0182" },
  ]);
  const [newSiblingName, setNewSiblingName] = useState("");
  const [newSiblingClass, setNewSiblingClass] = useState("Class 2-A");

  // Form State matching CampusPro DirectAdmissionNew.aspx exactly
  const [form, setForm] = useState({
    // Header
    school: "Shree Ram Public School Kanhra",
    session: "2026-2027",
    regFormNo: "700",
    regDate: new Date().toISOString().split("T")[0],
    enquiryType: "Visitors",
    numericAdmNo: "25029",
    charAdmNo: "SRP",
    boardType: "CBSE",

    // Personal Details
    name: "Arjun Verma",
    fName: "Manoj Verma",
    mName: "Kavita Verma",
    gender: "Male" as "Male" | "Female" | "Other",
    dob: "2018-05-10",
    familyId: "PPP-HR-90812",
    birthPlace: "Charkhi Dadri",
    isCwsn: "No" as "Yes" | "No",

    // Compliance & Identifiers (UDISE+, APAAR, SRN)
    religion: "Hindu",
    caste: "General / Brahmin",
    nationality: "Indian",
    category: "General",
    admCategoryConcession: "General (Standard Fee)",
    identificationMark: "Scar near left eyebrow",
    srnNo: "SRN-2026-88190",
    penNo: "PEN-9910-8273-01",
    apaarId: "APAAR-7721-0928-4410",
    aadhaarNo: "9012-3849-1102",

    // Contact
    whatsappMobile: "+91 98111 44556",
    guardianMobile: "+91 98111 44556",
    email: "manoj.verma@gmail.com",

    // Academic Details & Transport
    classCourse: "Class 4",
    streamSection: "A",
    rollNo: "18",
    isProvisional: false,
    isMigration: false,
    isLateralEntry: false,
    optSubject: "Robotics & Coding",
    area: "City Center Corridor",
    route: "Route 02 - Highway Expressway",
    busNo: "Bus 02",
    busStop: "Sector 14 Chowk",
    chargePerMonth: "1800",
    allotHouse: "Agni (Red House)",
    transportMonths: {
      Apr: true, May: true, Jun: false, Jul: true, Aug: true, Sep: true,
      Oct: true, Nov: true, Dec: true, Jan: true, Feb: true, Mar: true,
    } as Record<string, boolean>,

    // Present Address
    presentAddress: "House 24, Near Power House",
    presentVillageArea: "Charkhi Ward 4",
    presentPostOffice: "Head Post Office",
    presentCity: "CHARKHI DADRI",
    presentState: "HARYANA",
    presentPinCode: "127306",
    presentPhone: "",

    // Permanent Address
    sameAsPresent: true,
    permanentAddress: "House 24, Near Power House",
    permanentVillageArea: "Charkhi Ward 4",
    permanentPostOffice: "Head Post Office",
    permanentCity: "CHARKHI DADRI",
    permanentState: "HARYANA",
    permanentPinCode: "127306",
    permanentPhone: "",

    // Referred By & Consultant
    referredByName: "Staff Referral - Mr. Rajesh",
    referredByContact: "+91 98100 22334",
    referredByAddress: "Staff Colony, Kanhra",
    remarks: "Direct admission after campus walkthrough.",
    consultantName: "--Select--",
  });

  const handleChange = (field: string, value: string | boolean) => {
    setForm((prev) => {
      const updated = { ...prev, [field]: value };
      if (field === "sameAsPresent" && value === true) {
        updated.permanentAddress = prev.presentAddress;
        updated.permanentVillageArea = prev.presentVillageArea;
        updated.permanentPostOffice = prev.presentPostOffice;
        updated.permanentCity = prev.presentCity;
        updated.permanentState = prev.presentState;
        updated.permanentPinCode = prev.presentPinCode;
      }
      return updated;
    });
  };

  // Age As on 01-Apr-2026 calculation
  const calculatedAge = useMemo(() => {
    if (!form.dob) return "N/A";
    const dob = new Date(form.dob);
    const target = new Date("2026-04-01");
    let years = target.getFullYear() - dob.getFullYear();
    let months = target.getMonth() - dob.getMonth();
    if (months < 0) {
      years--;
      months += 12;
    }
    return `${years} Yrs, ${months} Mos`;
  }, [form.dob]);

  const toggleMonth = (m: string) => {
    setForm((p) => ({
      ...p,
      transportMonths: {
        ...p.transportMonths,
        [m]: !p.transportMonths[m],
      },
    }));
  };

  const handleAddSibling = () => {
    if (!newSiblingName.trim()) return;
    setSiblings((p) => [
      ...p,
      {
        name: newSiblingName,
        father: form.fName,
        class: newSiblingClass,
        admNo: `ADM-2026-00${Math.floor(Math.random() * 90 + 10)}`,
      },
    ]);
    setNewSiblingName("");
    setShowSiblingModal(false);
  };

  const handleSave = () => {
    if (!form.name.trim() || !form.fName.trim() || !form.guardianMobile.trim()) {
      alert("Please fill all mandatory fields marked with an asterisk (*): Student Name, Father's Name, and Guardian Mobile.");
      return;
    }
    const newId = `stu-adm-${form.numericAdmNo || Date.now()}`;
    const adm = `ADM-2026-${form.numericAdmNo}`;
    setGeneratedAdmNo(adm);
    setCreatedStudentId(newId);

    const nameParts = form.name.trim().split(" ");
    const fName = nameParts[0] || "Student";
    const lName = nameParts.slice(1).join(" ") || "";

    const newStudent: Student = {
      id: newId,
      admissionNumber: adm,
      admissionDate: form.regDate || new Date().toISOString().split("T")[0],
      firstName: fName,
      lastName: lName,
      fullName: form.name.trim(),
      dateOfBirth: form.dob || "2018-05-10",
      gender: form.gender,
      bloodGroup: "B+",
      socialCategory: (form.category as "General" | "OBC" | "SC" | "ST" | "EWS") || "General",
      nationality: form.nationality || "Indian",
      motherTongue: "Hindi",
      emergencyContactName: form.fName,
      emergencyContactNumber: form.guardianMobile,
      emergencyContactRelation: "Father",
      currentClass: form.classCourse,
      currentSection: form.streamSection,
      currentRollNumber: form.rollNo,
      currentSession: form.session,
      classTeacher: "Class Teacher",
      house: form.allotHouse,
      status: "Active",
      address: {
        residentialAddress: form.presentAddress,
        permanentAddress: form.permanentAddress,
        city: form.presentCity,
        state: form.presentState,
        pincode: form.presentPinCode,
        country: "India",
      },
      guardians: [
        {
          id: `g-${Date.now()}`,
          name: form.fName,
          relationship: "Father",
          mobile: form.guardianMobile,
          email: form.email || "",
          occupation: "Business/Service",
          isPrimaryContact: true,
          isEmergencyContact: true,
        },
      ],
      academicHistory: [],
      subjectAllocations: [],
      attendance: {
        overallPercentage: 100,
        totalWorkingDays: 1,
        attendedDays: 1,
        monthlyBreakdown: [],
        recentDailyRecords: [],
      },
      fees: {
        totalAnnualFee: 45000,
        totalPaid: 15000,
        totalPending: 30000,
        feeRecords: [],
      },
      documents: [],
      activityTimeline: [],
    };

    saveTenantStudent(undefined, newStudent);
    setShowSuccessModal(true);
  };

  return (
    <div className="space-y-3 pb-12 font-sans select-none" suppressHydrationWarning>
      {/* 1. TOP QUICK ACTION PILL BAR */}
      <ErpQuickNav activeModule="direct-admission" />

      {/* 2. TOP FORM CONTROL STRIP */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-xs" suppressHydrationWarning>
        <div className="flex flex-col xl:flex-row gap-4 items-start justify-between">
          <div className="flex-1 space-y-2.5 w-full">
            <div className="flex items-center justify-between pb-1 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <School className="h-4 w-4 text-[#00897B]" />
                <h2 className="text-sm font-bold text-slate-800 tracking-tight">
                  Direct Student Admission &amp; Enrollment
                </h2>
              </div>
              <div className="flex items-center gap-2 text-xs font-bold">
                <span className="text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200">
                  Last Reg No - 699
                </span>
                <span className="text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200">
                  Last Adm No - 25028
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-2 text-xs">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  School / College
                </label>
                <select
                  value={form.school}
                  onChange={(e) => handleChange("school", e.target.value)}
                  className="w-full h-8 px-2 rounded-md border border-slate-300 text-slate-800 font-medium focus:outline-hidden"
                >
                  <option>Shree Ram Public School Kanhra</option>
                  <option>ANVAYROBO Model International School</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Session
                </label>
                <select
                  value={form.session}
                  onChange={(e) => handleChange("session", e.target.value)}
                  className="w-full h-8 px-2 rounded-md border border-slate-300 text-slate-800 font-medium focus:outline-hidden"
                >
                  <option>2026-2027</option>
                  <option>2025-2026</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Reg Form No
                </label>
                <input
                  type="text"
                  value={form.regFormNo}
                  onChange={(e) => handleChange("regFormNo", e.target.value)}
                  className="w-full h-8 px-2 rounded-md border border-slate-300 text-slate-900 font-bold focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Reg Date
                </label>
                <input
                  type="date"
                  value={form.regDate}
                  onChange={(e) => handleChange("regDate", e.target.value)}
                  className="w-full h-8 px-2 rounded-md border border-slate-300 text-slate-800 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Enquiry Type
                </label>
                <select
                  value={form.enquiryType}
                  onChange={(e) => handleChange("enquiryType", e.target.value)}
                  className="w-full h-8 px-2 rounded-md border border-slate-300 text-slate-800 font-medium focus:outline-hidden"
                >
                  <option>Visitors</option>
                  <option>Direct Admission</option>
                  <option>Management Referral</option>
                </select>
              </div>
            </div>
          </div>

          {/* Right: Photo + Direct Fee Button */}
          <div className="shrink-0 flex items-center gap-3 pt-1 border-t xl:border-t-0 xl:border-l border-slate-200 xl:pl-4">
            <div className="text-center">
              <span className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                Student Image
              </span>
              <div className="h-24 w-20 rounded-md border border-slate-300 bg-slate-100 flex flex-col items-center justify-center relative shadow-2xs">
                {hasPhoto ? (
                  <User className="h-12 w-12 text-slate-400" />
                ) : (
                  <span className="text-[10px] text-slate-400">No Photo</span>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Link
                href="/finance/fees/collection"
                className="px-2.5 py-1 text-xs font-bold rounded-md bg-[#0288D1] hover:bg-[#0277BD] text-white flex items-center gap-1 shadow-xs transition-colors cursor-pointer select-none"
              >
                <CreditCard className="h-3 w-3" />
                <span>Fee Collect</span>
              </Link>
              <button
                type="button"
                onClick={() => setHasPhoto(true)}
                className="h-6.5 w-full rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center text-[10px] font-semibold border border-slate-300 transition-colors cursor-pointer"
              >
                <Camera className="h-3 w-3 mr-1 text-slate-600" /> Upload
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 3. SUB-TAB BAR */}
      <div className="flex items-center gap-1 border-b border-slate-200 bg-white px-3 pt-2 rounded-t-xl text-xs font-bold">
        {[
          { id: "main", label: "Main Info", icon: User },
          { id: "parent", label: "Parent's Info", icon: Users },
          { id: "other", label: "Other Info", icon: School },
          { id: "docs", label: "Update Document", icon: FileCheck },
          { id: "medical", label: "Medical Details", icon: HeartPulse },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-3.5 py-1.5 rounded-t-lg transition-all cursor-pointer flex items-center gap-1.5 border-t border-x ${
                isActive
                  ? "bg-[#0288D1] text-white border-[#0288D1] shadow-xs"
                  : "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200/80"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 4. SUB-TAB CONTENT */}
      <div className="bg-white rounded-b-xl border border-t-0 border-slate-200 p-4 space-y-4 shadow-xs">
        {activeTab === "main" && (
          <div className="space-y-4">
            {/* PERSONAL DETAILS & SIBLING INFORMATION */}
            <div className="border border-slate-200 rounded-lg p-3 relative">
              <span className="absolute -top-2.5 left-3 bg-white px-1.5 text-[11px] font-bold text-slate-800">
                Personal Details / Sibling Information
              </span>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-2 text-xs pt-1">
                {/* Column 1 */}
                <div className="space-y-2">
                  <div className="flex items-center">
                    <label className="w-24 shrink-0 text-slate-700 font-medium text-[11px]">
                      Name <span className="text-rose-500 font-bold">*</span>
                    </label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => handleChange("name", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 font-semibold"
                    />
                  </div>

                  <div className="flex items-center">
                    <label className="w-24 shrink-0 text-slate-700 font-medium text-[11px]">
                      F&apos;Name <span className="text-rose-500 font-bold">*</span>
                    </label>
                    <input
                      type="text"
                      value={form.fName}
                      onChange={(e) => handleChange("fName", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 font-semibold"
                    />
                  </div>

                  <div className="flex items-center">
                    <label className="w-24 shrink-0 text-slate-700 font-medium text-[11px]">
                      M&apos;Name <span className="text-rose-500 font-bold">*</span>
                    </label>
                    <input
                      type="text"
                      value={form.mName}
                      onChange={(e) => handleChange("mName", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 font-semibold"
                    />
                  </div>

                  <div className="flex items-center">
                    <label className="w-24 shrink-0 text-slate-700 font-medium text-[11px]">Gender</label>
                    <div className="flex items-center gap-3 text-slate-800">
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input
                          type="radio"
                          name="da_gender"
                          value="Male"
                          checked={form.gender === "Male"}
                          onChange={() => handleChange("gender", "Male")}
                        />
                        <span>Male</span>
                      </label>
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input
                          type="radio"
                          name="da_gender"
                          value="Female"
                          checked={form.gender === "Female"}
                          onChange={() => handleChange("gender", "Female")}
                        />
                        <span>Female</span>
                      </label>
                    </div>
                  </div>

                  <div className="flex items-center">
                    <label className="w-24 shrink-0 text-slate-700 font-medium text-[11px]">Date of Birth</label>
                    <input
                      type="date"
                      value={form.dob}
                      onChange={(e) => handleChange("dob", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                    />
                  </div>

                  <div className="flex items-center bg-teal-50/70 p-1 rounded-sm border border-teal-200">
                    <label className="w-28 shrink-0 text-teal-800 font-bold text-[10.5px]">
                      Age As On 01-Apr-26:
                    </label>
                    <span className="font-bold text-teal-900 font-mono">{calculatedAge}</span>
                  </div>

                  <div className="flex items-center">
                    <label className="w-24 shrink-0 text-slate-700 font-medium text-[11px]">Family ID (PPP)</label>
                    <input
                      type="text"
                      value={form.familyId}
                      onChange={(e) => handleChange("familyId", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                    />
                  </div>
                </div>

                {/* Column 2 */}
                <div className="space-y-2">
                  <div className="flex items-center">
                    <label className="w-28 shrink-0 text-slate-700 font-medium text-[11px]">Religion</label>
                    <select
                      value={form.religion}
                      onChange={(e) => handleChange("religion", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                    >
                      <option>Hindu</option>
                      <option>Muslim</option>
                      <option>Sikh</option>
                      <option>Christian</option>
                    </select>
                  </div>

                  <div className="flex items-center">
                    <label className="w-28 shrink-0 text-slate-700 font-medium text-[11px]">
                      WhatsApp Mob. <span className="text-rose-500 font-bold">*</span>
                    </label>
                    <input
                      type="tel"
                      value={form.whatsappMobile}
                      onChange={(e) => handleChange("whatsappMobile", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 font-semibold"
                    />
                  </div>

                  <div className="flex items-center">
                    <label className="w-28 shrink-0 text-slate-700 font-medium text-[11px]">
                      Guardian Mob. <span className="text-rose-500 font-bold">*</span>
                    </label>
                    <input
                      type="tel"
                      value={form.guardianMobile}
                      onChange={(e) => handleChange("guardianMobile", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 font-semibold"
                    />
                  </div>

                  <div className="flex items-center">
                    <label className="w-28 shrink-0 text-slate-700 font-medium text-[11px]">Email</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => handleChange("email", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                    />
                  </div>

                  <div className="flex items-center">
                    <label className="w-28 shrink-0 text-slate-700 font-medium text-[11px]">Aadhaar No</label>
                    <input
                      type="text"
                      value={form.aadhaarNo}
                      onChange={(e) => handleChange("aadhaarNo", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                    />
                  </div>

                  <div className="flex items-center">
                    <label className="w-28 shrink-0 text-slate-700 font-medium text-[11px]">PEN (UDISE+)</label>
                    <input
                      type="text"
                      value={form.penNo}
                      onChange={(e) => handleChange("penNo", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 font-mono text-[11px]"
                    />
                  </div>

                  <div className="flex items-center">
                    <label className="w-28 shrink-0 text-slate-700 font-medium text-[11px]">APAAR ID</label>
                    <input
                      type="text"
                      value={form.apaarId}
                      onChange={(e) => handleChange("apaarId", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 font-mono text-[11px]"
                    />
                  </div>
                </div>

                {/* Column 3 */}
                <div className="space-y-2">
                  <div className="flex items-center">
                    <label className="w-28 shrink-0 text-slate-700 font-medium text-[11px]">Adm. Concession</label>
                    <select
                      value={form.admCategoryConcession}
                      onChange={(e) => handleChange("admCategoryConcession", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 font-medium"
                    >
                      <option>General (Standard Fee)</option>
                      <option>Staff Ward (15% Waiver)</option>
                      <option>Sibling Concession (10%)</option>
                      <option>RTE / 134A Free Ship</option>
                      <option>Merit Scholarship</option>
                    </select>
                  </div>

                  <div className="flex items-center">
                    <label className="w-28 shrink-0 text-slate-700 font-medium text-[11px]">Category</label>
                    <select
                      value={form.category}
                      onChange={(e) => handleChange("category", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                    >
                      <option>General</option>
                      <option>OBC</option>
                      <option>SC</option>
                      <option>ST</option>
                      <option>EWS</option>
                    </select>
                  </div>

                  <div className="flex items-center">
                    <label className="w-28 shrink-0 text-slate-700 font-medium text-[11px]">Caste</label>
                    <input
                      type="text"
                      value={form.caste}
                      onChange={(e) => handleChange("caste", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                    />
                  </div>

                  <div className="flex items-center">
                    <label className="w-28 shrink-0 text-slate-700 font-medium text-[11px]">Nationality</label>
                    <input
                      type="text"
                      value={form.nationality}
                      onChange={(e) => handleChange("nationality", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                    />
                  </div>

                  <div className="flex items-center">
                    <label className="w-28 shrink-0 text-slate-700 font-medium text-[11px]">SRN No (State MIS)</label>
                    <input
                      type="text"
                      value={form.srnNo}
                      onChange={(e) => handleChange("srnNo", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                    />
                  </div>

                  <div className="flex items-center">
                    <label className="w-28 shrink-0 text-slate-700 font-medium text-[11px]">Identification Mark</label>
                    <input
                      type="text"
                      value={form.identificationMark}
                      onChange={(e) => handleChange("identificationMark", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                    />
                  </div>
                </div>
              </div>

              {/* Sibling Details Section */}
              <div className="mt-3 pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between bg-teal-700 text-white px-2.5 py-1.5 rounded-t-md text-xs font-bold">
                  <span>Enrolled Siblings in Same School ({siblings.length})</span>
                  <button
                    type="button"
                    onClick={() => setShowSiblingModal(true)}
                    className="bg-white/20 hover:bg-white/30 text-white px-2 py-0.5 rounded-sm flex items-center gap-1 text-[11px] cursor-pointer"
                  >
                    <Plus className="h-3 w-3" /> Add Sibling Detail
                  </button>
                </div>

                <div className="border border-t-0 border-slate-200 rounded-b-md p-2 bg-slate-50 text-xs">
                  {siblings.length === 0 ? (
                    <span className="text-slate-400 italic">No siblings currently linked.</span>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {siblings.map((sib, i) => (
                        <div key={i} className="flex items-center justify-between p-2 bg-white rounded-md border border-slate-200">
                          <div>
                            <span className="font-bold text-slate-900">{sib.name}</span>
                            <span className="text-slate-500 text-[11px] block">{sib.class} • Adm No: {sib.admNo}</span>
                          </div>
                          <StatusBadge variant="teal" size="sm">
                            10% Discount Active
                          </StatusBadge>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* ACADEMIC PLACEMENT / TRANSPORT / HOUSE */}
            <div className="border border-slate-200 rounded-lg p-3 relative">
              <span className="absolute -top-2.5 left-3 bg-white px-1.5 text-[11px] font-bold text-slate-800 flex items-center gap-1">
                <Bus className="h-3 w-3 text-teal-600" /> Academic Placement / Transport / House
              </span>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-2 text-xs pt-1">
                <div className="space-y-2">
                  <div className="flex items-center">
                    <label className="w-24 shrink-0 text-slate-700 font-medium text-[11px]">
                      Class/Course <span className="text-rose-500 font-bold">*</span>
                    </label>
                    <select
                      value={form.classCourse}
                      onChange={(e) => handleChange("classCourse", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 font-bold"
                    >
                      <option>Nursery</option>
                      <option>Class 1</option>
                      <option>Class 2</option>
                      <option>Class 3</option>
                      <option>Class 4</option>
                      <option>Class 5</option>
                      <option>Class 6</option>
                      <option>Class 7</option>
                      <option>Class 8</option>
                      <option>Class 9</option>
                      <option>Class 10</option>
                    </select>
                  </div>

                  <div className="flex items-center">
                    <label className="w-24 shrink-0 text-slate-700 font-medium text-[11px]">Stream/Section</label>
                    <select
                      value={form.streamSection}
                      onChange={(e) => handleChange("streamSection", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                    >
                      <option>A</option>
                      <option>B</option>
                      <option>C</option>
                    </select>
                  </div>

                  <div className="flex items-center">
                    <label className="w-24 shrink-0 text-slate-700 font-medium text-[11px]">Numeric Adm No</label>
                    <input
                      type="text"
                      value={form.numericAdmNo}
                      onChange={(e) => handleChange("numericAdmNo", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 font-mono font-bold text-teal-700"
                    />
                  </div>

                  <div className="flex items-center">
                    <label className="w-24 shrink-0 text-slate-700 font-medium text-[11px]">Board Type</label>
                    <select
                      value={form.boardType}
                      onChange={(e) => handleChange("boardType", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 font-medium"
                    >
                      <option>CBSE</option>
                      <option>ICSE</option>
                      <option>Haryana State Board</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center">
                    <label className="w-24 shrink-0 text-slate-700 font-medium text-[11px]">Opt. Subject</label>
                    <select
                      value={form.optSubject}
                      onChange={(e) => handleChange("optSubject", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                    >
                      <option>Robotics &amp; Coding</option>
                      <option>French Language</option>
                      <option>Vocal Music</option>
                    </select>
                  </div>

                  <div className="flex items-center">
                    <label className="w-24 shrink-0 text-slate-700 font-medium text-[11px]">Area</label>
                    <select
                      value={form.area}
                      onChange={(e) => handleChange("area", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                    >
                      <option>City Center Corridor</option>
                      <option>Sector 14 Zone</option>
                    </select>
                  </div>

                  <div className="flex items-center">
                    <label className="w-24 shrink-0 text-slate-700 font-medium text-[11px]">Route</label>
                    <select
                      value={form.route}
                      onChange={(e) => handleChange("route", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                    >
                      <option>Route 02 - Highway Expressway</option>
                      <option>Route 03 - South Corridor</option>
                    </select>
                  </div>

                  <div className="flex items-center">
                    <label className="w-24 shrink-0 text-slate-700 font-medium text-[11px]">Allot House</label>
                    <select
                      value={form.allotHouse}
                      onChange={(e) => handleChange("allotHouse", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 font-bold"
                    >
                      <option>Agni (Red House)</option>
                      <option>Vayu (Blue House)</option>
                      <option>Prithvi (Green House)</option>
                      <option>Jal (Yellow House)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center">
                    <label className="w-24 shrink-0 text-slate-700 font-medium text-[11px]">Bus Stop</label>
                    <select
                      value={form.busStop}
                      onChange={(e) => handleChange("busStop", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                    >
                      <option>Sector 14 Chowk</option>
                      <option>Main Gate Junction</option>
                    </select>
                  </div>

                  <div className="flex items-center">
                    <label className="w-24 shrink-0 text-slate-700 font-medium text-[11px]">Charge /Month</label>
                    <input
                      type="text"
                      value={form.chargePerMonth}
                      onChange={(e) => handleChange("chargePerMonth", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 font-bold"
                    />
                  </div>

                  <div>
                    <span className="text-[11px] text-slate-600 font-medium block mb-1">
                      Transport Months
                    </span>
                    <div className="grid grid-cols-6 gap-1 bg-slate-50 p-1.5 rounded-sm border border-slate-200">
                      {ACADEMIC_MONTHS.map((m) => (
                        <label key={m} className="flex items-center gap-1 text-[10px] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={!!form.transportMonths[m]}
                            onChange={() => toggleMonth(m)}
                            className="rounded-xs text-teal-600 focus:ring-0"
                          />
                          <span>{m}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* SIDE BY SIDE PRESENT & PERMANENT ADDRESS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3 border rounded-lg space-y-2">
                <span className="font-bold text-slate-800 flex items-center gap-1 text-[11px]">
                  <MapPin className="h-3 w-3 text-blue-600" /> Present Address
                </span>
                <input
                  type="text"
                  placeholder="Street / House No"
                  value={form.presentAddress}
                  onChange={(e) => handleChange("presentAddress", e.target.value)}
                  className="w-full h-7.5 px-2 border rounded-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={form.presentCity}
                    onChange={(e) => handleChange("presentCity", e.target.value)}
                    className="h-7.5 px-2 border rounded-sm"
                  />
                  <input
                    type="text"
                    value={form.presentState}
                    onChange={(e) => handleChange("presentState", e.target.value)}
                    className="h-7.5 px-2 border rounded-sm"
                  />
                </div>
              </div>

              <div className="p-3 border rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 flex items-center gap-1 text-[11px]">
                    <MapPin className="h-3 w-3 text-emerald-600" /> Permanent Address
                  </span>
                  <label className="text-rose-600 font-bold flex items-center gap-1 cursor-pointer text-[10.5px]">
                    <input
                      type="checkbox"
                      checked={form.sameAsPresent}
                      onChange={(e) => handleChange("sameAsPresent", e.target.checked)}
                    />
                    <span>Same As Present Address</span>
                  </label>
                </div>
                <input
                  type="text"
                  disabled={form.sameAsPresent}
                  value={form.permanentAddress}
                  onChange={(e) => handleChange("permanentAddress", e.target.value)}
                  className="w-full h-7.5 px-2 border rounded-sm disabled:bg-slate-100"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    disabled={form.sameAsPresent}
                    value={form.permanentCity}
                    onChange={(e) => handleChange("permanentCity", e.target.value)}
                    className="h-7.5 px-2 border rounded-sm disabled:bg-slate-100"
                  />
                  <input
                    type="text"
                    disabled={form.sameAsPresent}
                    value={form.permanentState}
                    onChange={(e) => handleChange("permanentState", e.target.value)}
                    className="h-7.5 px-2 border rounded-sm disabled:bg-slate-100"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab !== "main" && (
          <div className="p-8 text-center text-slate-500 bg-slate-50 rounded-lg">
            <CheckCircle2 className="h-8 w-8 text-teal-600 mx-auto mb-2" />
            <h4 className="font-bold text-slate-800 text-sm capitalize">{activeTab} Details Active</h4>
            <p className="text-xs text-slate-500">
              Information is synced with ANVAYROBO Student Information System and UDISE+ database.
            </p>
          </div>
        )}
      </div>

      {/* 5. BOTTOM ACTIONS */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-3 shadow-md flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" size="sm" onClick={() => window.location.reload()} leftIcon={<RotateCcw className="h-3.5 w-3.5" />}>
          Reset
        </Button>

        <div className="flex items-center gap-2">
          <Button href="/finance/fees/collection" variant="outline" size="sm" leftIcon={<CreditCard className="h-4 w-4" />}>
            Collect Initial Fee
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleSave}
            leftIcon={<Save className="h-4 w-4" />}
            className="bg-[#00897B] hover:bg-[#00796B] border-none text-white font-bold"
          >
            Save &amp; Generate Permanent Record (F2)
          </Button>
        </div>
      </div>

      {/* SIBLING LINK MODAL */}
      <Modal isOpen={showSiblingModal} onClose={() => setShowSiblingModal(false)} title="Link Sibling to Student" size="sm">
        <div className="space-y-3 py-2 text-xs">
          <div>
            <label className="text-slate-600 font-medium">Sibling Full Name</label>
            <input
              type="text"
              placeholder="e.g. Meera Sharma"
              value={newSiblingName}
              onChange={(e) => setNewSiblingName(e.target.value)}
              className="w-full h-8 px-2 border rounded-md"
            />
          </div>
          <div>
            <label className="text-slate-600 font-medium">Class &amp; Section</label>
            <select
              value={newSiblingClass}
              onChange={(e) => setNewSiblingClass(e.target.value)}
              className="w-full h-8 px-2 border rounded-md"
            >
              <option>Class 1-A</option>
              <option>Class 2-A</option>
              <option>Class 6-B</option>
              <option>Class 7-B</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button size="sm" variant="outline" onClick={() => setShowSiblingModal(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleAddSibling} className="bg-[#00897B] text-white">
              Link Sibling
            </Button>
          </div>
        </div>
      </Modal>

      {/* CONFIRMATION MODAL */}
      <Modal isOpen={showSuccessModal} onClose={() => setShowSuccessModal(false)} title="Direct Admission Generated" size="md">
        <div className="space-y-4 py-2 text-xs">
          <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-200 flex items-center gap-3">
            <CheckCircle2 className="h-7 w-7 text-emerald-600 shrink-0" />
            <div>
              <h4 className="font-bold text-sm">Permanent Admission Confirmed</h4>
              <p className="text-xs text-emerald-700">Student is now active with assigned Section and House.</p>
            </div>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl space-y-2 border">
            <div className="flex justify-between">
              <span className="text-slate-500">Permanent Adm No:</span>
              <span className="font-bold text-slate-900">{generatedAdmNo}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Student Name:</span>
              <span className="font-bold text-slate-900">{form.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Class &amp; Section:</span>
              <span className="font-bold text-teal-700">{form.classCourse} - Section {form.streamSection}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Allotted House:</span>
              <span className="font-bold text-rose-700">{form.allotHouse}</span>
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-2 pt-2">
            <Button size="sm" variant="outline" onClick={() => { setShowSuccessModal(false); window.print(); }} leftIcon={<Printer className="h-4 w-4" />}>
              Print Slip
            </Button>
            <Link
              href={`/academics/students/${createdStudentId}/id-card`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs transition-colors"
            >
              Print ID Card
            </Link>
            <Link
              href="/academics/students"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors"
            >
              View in Directory
            </Link>
            <Button href="/finance/fees/collection" size="sm" className="bg-[#00897B] text-white">
              Proceed to Fee Collection
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
