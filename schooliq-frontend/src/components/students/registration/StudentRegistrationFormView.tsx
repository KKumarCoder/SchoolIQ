"use client";

import React, { useState, useMemo, useRef } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  User,
  Users,
  Search,
  Plus,
  Mail,
  Camera,
  Trash2,
  Save,
  Printer,
  CreditCard,
  RotateCcw,
  CheckCircle2,
  FileText,
  School,
  Bus,
  MapPin,
  HeartPulse,
  Award,
  ScanLine,
  IdCard,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { ErpQuickNav } from "@/components/common/ErpQuickNav";
import { MOCK_STUDENTS } from "@/data/students/mockData";
import { QRCodeImage } from "@/components/common/QRCodeImage";
import { saveNewAdmittedStudent } from "@/services/hardwareAttendanceStore";
import { saveTenantStudent } from "@/services/tenantDataStore";
import { Student } from "@/types/students";

const ACADEMIC_MONTHS = [
  { key: "Apr", label: "Apr" },
  { key: "May", label: "May" },
  { key: "Jun", label: "Jun" },
  { key: "Jul", label: "Jul" },
  { key: "Aug", label: "Aug" },
  { key: "Sep", label: "Sep" },
  { key: "Oct", label: "Oct" },
  { key: "Nov", label: "Nov" },
  { key: "Dec", label: "Dec" },
  { key: "Jan", label: "Jan" },
  { key: "Feb", label: "Feb" },
  { key: "Mar", label: "Mar" },
];

export interface SchoolHouse {
  id: string;
  name: string;
  colorName: string;
  badgeColor: string; // Tailwind bg
  textColor: string;
  borderColor: string;
}

const INITIAL_HOUSES: SchoolHouse[] = [
  {
    id: "h-agni",
    name: "Agni (Red) House",
    colorName: "Red",
    badgeColor: "bg-rose-500",
    textColor: "text-rose-700",
    borderColor: "border-rose-300",
  },
  {
    id: "h-prithvi",
    name: "Prithvi (Blue) House",
    colorName: "Blue",
    badgeColor: "bg-blue-500",
    textColor: "text-blue-700",
    borderColor: "border-blue-300",
  },
  {
    id: "h-jal",
    name: "Jal (Green) House",
    colorName: "Green",
    badgeColor: "bg-emerald-500",
    textColor: "text-emerald-700",
    borderColor: "border-emerald-300",
  },
  {
    id: "h-vayu",
    name: "Vayu (Yellow) House",
    colorName: "Yellow",
    badgeColor: "bg-amber-500",
    textColor: "text-amber-700",
    borderColor: "border-amber-300",
  },
];

export interface SiblingItem {
  id: string;
  admissionNo: string;
  name: string;
  fatherName: string;
  classSection: string;
}

export const StudentRegistrationFormView: React.FC = () => {
  const searchParams = useSearchParams();
  const nextIdRef = useRef(100);

  // Prefill hooks from Admissions CRM
  const prefillAdmissionId = searchParams.get("admissionId");
  const prefillCandidate = searchParams.get("candidate");
  const prefillClass = searchParams.get("class");
  const prefillParent = searchParams.get("parent");
  const prefillPhone = searchParams.get("phone");

  // Active sub-tab: "main" | "parent" | "other"
  const [activeTab, setActiveTab] = useState<"main" | "parent" | "other">("main");

  // Success Modal
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [generatedAdmissionNo, setGeneratedAdmissionNo] = useState("");
  const [createdStudentId, setCreatedStudentId] = useState("stu-001");

  // Photo state
  const [hasPhoto, setHasPhoto] = useState(true);

  // Quick lookup query in top header
  const [studentSearchLookup, setStudentSearchLookup] = useState("");

  // School Houses state
  const [houses, setHouses] = useState<SchoolHouse[]>(INITIAL_HOUSES);
  const [isAddHouseModalOpen, setIsAddHouseModalOpen] = useState(false);
  const [newHouseName, setNewHouseName] = useState("");
  const [newHouseColor, setNewHouseColor] = useState("Red");

  // Siblings state & modal
  const [siblings, setSiblings] = useState<SiblingItem[]>([]);
  const [isAddSiblingModalOpen, setIsAddSiblingModalOpen] = useState(false);
  const [siblingSearchQuery, setSiblingSearchQuery] = useState("");

  // Form State
  const [form, setForm] = useState(() => ({
    // Header Meta
    schoolCollege: "Shree Ram Public School Kanhra (ANVAYROBO Campus)",
    session: "2026-2027",
    registrationNo: "700",
    admissionNo: "25029",
    registrationType: prefillAdmissionId ? "Admissions CRM Direct" : "Direct Admission",
    regDate: "2026-11-05",
    enquiryType: prefillAdmissionId ? "Direct Admission" : "Visitors",

    // Main Info - Personal Details
    name: prefillCandidate || "",
    fName: prefillParent || "",
    mName: "",
    gender: "Male" as "Male" | "Female" | "Other",
    dob: "2018-06-12",
    birthPlace: "Charkhi Dadri",
    isCwsn: false,
    cwsnDisabilityType: "None",
    bloodGroup: "B+",
    category: "General",
    familyId: "",
    religion: "Hindu",
    caste: "General / Brahmin",
    aadhaarNo: "",
    apaarId: "", // 12-digit One Nation One Student ID
    penNo: "", // 11-digit UDISE+ Permanent Education Number
    srnNo: "", // State Registration Number
    guardianMob: prefillPhone || "",
    stuOtherMob: "",
    email: "",
    nationality: "Indian",

    // Main Info - Academic Details & House
    classCourse: prefillClass || "Class 4",
    section: "A",
    stream: "General",
    rollNo: "04",
    board: "CBSE",
    house: "Agni (Red) House",
    houseRole: "Member",
    optionalSubject: "Computer Science & AI",
    secondLanguage: "Hindi",
    thirdLanguage: "Sanskrit",
    isMigration: false,
    isLateralEntry: false,
    isProvisional: false,

    // Transport
    isTransportRequired: true,
    transportArea: "Sector 14 Zone",
    transportRoute: "Route 03 - South Corridor",
    busNo: "Bus 04",
    busStop: "Main Gate Junction",
    chargePerMonth: "1800",
    transportMonths: {
      Apr: true,
      May: true,
      Jun: false,
      Jul: true,
      Aug: true,
      Sep: true,
      Oct: true,
      Nov: true,
      Dec: true,
      Jan: true,
      Feb: true,
      Mar: true,
    } as Record<string, boolean>,

    // Main Info - Present Address
    presentAddress: "House No 42, Green Avenue",
    presentVillageArea: "Charkhi Ward 4",
    presentPostOffice: "Head Post Office",
    presentCity: "CHARKHI DADRI",
    presentState: "HARYANA",
    presentPinCode: "127306",
    presentPhoneNo: "",

    // Main Info - Permanent Address
    sameAsPresentAddress: true,
    permanentAddress: "House No 42, Green Avenue",
    permanentVillageArea: "Charkhi Ward 4",
    permanentPostOffice: "Head Post Office",
    permanentCity: "CHARKHI DADRI",
    permanentState: "HARYANA",
    permanentPinCode: "127306",
    permanentPhoneNo: "",

    // Main Info - Referred By
    referredByName: "",
    referredByContact: "",
    dateOfTest: "2026-11-05",
    remarks: prefillAdmissionId ? `Onboarded from Admissions CRM Ref: ${prefillAdmissionId}` : "",
    referredByAddress: "",

    // Parent's Info Tab Details
    primaryAppContact: "Father",
    fatherQualification: "Post Graduate (M.Tech)",
    fatherOccupation: "Software Engineer",
    fatherOrg: "Tech Corp",
    fatherIncome: "₹12,00,000 / annum",
    fatherAadhaar: "",
    fatherOfficeAddress: "Cyber City, Gurugram",

    motherQualification: "Graduate (B.Ed)",
    motherOccupation: "Teacher",
    motherOrg: "Public School",
    motherIncome: "₹6,50,000 / annum",
    motherAadhaar: "",
    motherOfficeAddress: "",

    guardianName: "",
    guardianRelation: "Father",
    guardianOccupation: "",
    guardianAddress: "",
    emergencyContactPerson: prefillParent || "Father",
    emergencyContactPhone: prefillPhone || "+91 98111 22334",

    // Other Info Tab Details
    previousSchool: "Delhi Public School",
    previousBoard: "CBSE",
    previousClass: "Class 3",
    previousMarksPercentage: "92.4%",
    previousTcNo: "TC/2026/891",
    previousTcDate: "2026-03-28",

    medicalConditions: "None reported",
    allergies: "None",
    identificationMark: "Small mole on right forearm",
    concessionCategory: "General",

    // Document Checklist
    docs: {
      birthCertificate: true,
      transferCertificate: true,
      previousMarksheet: true,
      aadhaarCard: true,
      studentPhoto: true,
      casteCertificate: false,
      medicalFitness: true,
    },
  }));

  // Auto-calculate Age as on 1st April 2026 (CBSE Standard)
  const calculatedAge = useMemo(() => {
    if (!form.dob) return "";
    const birthDate = new Date(form.dob);
    const targetDate = new Date("2026-04-01");
    if (isNaN(birthDate.getTime())) return "";

    let years = targetDate.getFullYear() - birthDate.getFullYear();
    let months = targetDate.getMonth() - birthDate.getMonth();
    let days = targetDate.getDate() - birthDate.getDate();

    if (days < 0) {
      months -= 1;
      const prevMonthDays = new Date(targetDate.getFullYear(), targetDate.getMonth(), 0).getDate();
      days += prevMonthDays;
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }
    if (years < 0) return "Invalid DOB";
    return `${years} Yrs, ${months} Mths, ${days} Days`;
  }, [form.dob]);

  // Is senior secondary (Class 11 or 12) to show Stream
  const isSeniorSecondary = useMemo(() => {
    return form.classCourse.includes("Class 11") || form.classCourse.includes("Class 12");
  }, [form.classCourse]);

  // Active selected house metadata
  const selectedHouseObj = useMemo(() => {
    return houses.find((h) => h.name === form.house) || houses[0];
  }, [houses, form.house]);

  // Handle Input Changes
  const handleChange = (
    field: string,
    value: string | boolean | Record<string, boolean>
  ) => {
    setForm((prev) => {
      const updated = { ...prev, [field]: value };

      if (field === "sameAsPresentAddress" && value === true) {
        updated.permanentAddress = prev.presentAddress;
        updated.permanentVillageArea = prev.presentVillageArea;
        updated.permanentPostOffice = prev.presentPostOffice;
        updated.permanentCity = prev.presentCity;
        updated.permanentState = prev.presentState;
        updated.permanentPinCode = prev.presentPinCode;
        updated.permanentPhoneNo = prev.presentPhoneNo;
      } else if (prev.sameAsPresentAddress && field.startsWith("present")) {
        const suffix = field.replace("present", "");
        const permField = `permanent${suffix}` as keyof typeof prev;
        if (permField in updated) {
          (updated as Record<string, unknown>)[permField] = value;
        }
      }

      return updated;
    });
  };

  // Toggle Month Checkbox
  const toggleMonth = (monthKey: string) => {
    setForm((prev) => ({
      ...prev,
      transportMonths: {
        ...prev.transportMonths,
        [monthKey]: !prev.transportMonths[monthKey],
      },
    }));
  };

  // Add Custom House Handler
  const handleAddNewHouse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHouseName.trim()) return;

    let badgeColor = "bg-rose-500";
    let textColor = "text-rose-700";
    let borderColor = "border-rose-300";

    if (newHouseColor === "Blue") {
      badgeColor = "bg-blue-500";
      textColor = "text-blue-700";
      borderColor = "border-blue-300";
    } else if (newHouseColor === "Green") {
      badgeColor = "bg-emerald-500";
      textColor = "text-emerald-700";
      borderColor = "border-emerald-300";
    } else if (newHouseColor === "Yellow") {
      badgeColor = "bg-amber-500";
      textColor = "text-amber-700";
      borderColor = "border-amber-300";
    } else if (newHouseColor === "Purple") {
      badgeColor = "bg-purple-500";
      textColor = "text-purple-700";
      borderColor = "border-purple-300";
    }

    const houseItem: SchoolHouse = {
      id: `h-${++nextIdRef.current}`,
      name: `${newHouseName.trim()} (${newHouseColor}) House`,
      colorName: newHouseColor,
      badgeColor,
      textColor,
      borderColor,
    };

    setHouses((prev) => [...prev, houseItem]);
    setForm((prev) => ({ ...prev, house: houseItem.name }));
    setIsAddHouseModalOpen(false);
    setNewHouseName("");
  };

  // Sibling Add Handler
  const handleAddSiblingFromStudent = (student: (typeof MOCK_STUDENTS)[0]) => {
    const exists = siblings.some((s) => s.admissionNo === student.admissionNumber);
    if (exists) {
      alert("This student is already linked as a sibling.");
      return;
    }

    const newSibling: SiblingItem = {
      id: `sib-${++nextIdRef.current}`,
      admissionNo: student.admissionNumber,
      name: student.fullName,
      fatherName: student.guardians[0]?.name || "Father",
      classSection: `${student.currentClass} - Sec ${student.currentSection}`,
    };

    setSiblings((prev) => [...prev, newSibling]);
    setIsAddSiblingModalOpen(false);
  };

  const handleRemoveSibling = (id: string) => {
    setSiblings((prev) => prev.filter((s) => s.id !== id));
  };

  // Save handler
  const handleSave = (actionType: "save" | "print" | "fee") => {
    if (!form.name.trim() || !form.fName.trim() || !form.guardianMob.trim()) {
      alert(
        "Please enter the mandatory fields marked with an asterisk (*): Student Name, Father's Name, and Guardian Mobile."
      );
      return;
    }

    const admNo = `ADM-2026-${form.admissionNo || "25029"}`;
    setGeneratedAdmissionNo(admNo);

    // Generate persistent student record for ID Card & Hardware Attendance
    const newId = `stu-adm-${form.admissionNo || Date.now()}`;
    setCreatedStudentId(newId);

    const nameParts = form.name.trim().split(" ");
    const fName = nameParts[0] || "Student";
    const lName = nameParts.slice(1).join(" ") || "Kumar";

    const newStudentObj: Student = {
      id: newId,
      admissionNumber: admNo,
      admissionDate: new Date().toISOString().split("T")[0],
      firstName: fName,
      lastName: lName,
      fullName: form.name.trim(),
      dateOfBirth: form.dob || "2015-05-12",
      gender: form.gender === "Female" ? "Female" : "Male",
      bloodGroup: (form.bloodGroup as Student["bloodGroup"]) || "B+",
      socialCategory: "General",
      nationality: "Indian",
      motherTongue: "Hindi",
      emergencyContactName: form.fName || "Father",
      emergencyContactNumber: form.guardianMob || "+91 98765 43210",
      emergencyContactRelation: "Father",
      currentClass: form.classCourse || "Class 10",
      currentSection: form.section || "A",
      currentRollNumber: form.rollNo || "42",
      currentSession: form.session || "2026-2027",
      classTeacher: "Mrs. Sunita Verma",
      house: form.house || "Agni (Red) House",
      status: "Active",
      address: {
        residentialAddress: form.presentAddress || "Sector 78, Expressway",
        permanentAddress: form.permanentAddress || "Sector 78, Expressway",
        city: form.presentCity || "Noida",
        state: form.presentState || "Uttar Pradesh",
        pincode: form.presentPinCode || "201301",
        country: "India",
      },
      guardians: [
        {
          id: `g-${Date.now()}`,
          name: form.fName || "Guardian",
          relationship: "Father",
          mobile: form.guardianMob || "+91 98765 43210",
          email: form.email || "parent@schooliq.io",
          occupation: form.fatherOccupation || "Business",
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
        totalAnnualFee: 65000,
        totalPaid: 25000,
        totalPending: 40000,
        feeRecords: [],
      },
      documents: [],
      activityTimeline: [],
    };

    saveNewAdmittedStudent(newStudentObj);
    saveTenantStudent(undefined, newStudentObj);

    if (actionType === "print") {
      window.print();
    } else if (actionType === "fee") {
      setShowSuccessModal(true);
    } else {
      setShowSuccessModal(true);
    }
  };

  const handleReset = () => {
    if (confirm("Are you sure you want to reset all form entries?")) {
      window.location.reload();
    }
  };

  const selectedTransportMonthCount = Object.values(form.transportMonths).filter(Boolean).length;

  return (
    <div className="space-y-4 text-slate-800">
      {/* 1. TOP QUICK NAVIGATION BAR */}
      <ErpQuickNav activeModule="direct-admission" />

      {/* 2. TOP FORM HEADER CARD */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
        <div className="flex flex-col xl:flex-row items-start justify-between gap-4">
          <div className="flex-1 space-y-3 w-full">
            {/* Title & Last Numbers Badge */}
            <div className="flex flex-wrap items-center justify-between border-b border-slate-100 pb-2 gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                  <School className="h-4 w-4 text-[#0288D1]" /> Student Admission &amp; Direct Enrolment
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-50 text-blue-700 border border-blue-200">
                  CBSE / SARAS Compliant
                </span>
              </div>

              <div className="flex items-center gap-3 text-xs">
                <span className="text-rose-600 font-bold bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                  Last Registration No - 699
                </span>
                <span className="text-blue-700 font-bold bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                  Last Adm No - 25028
                </span>
              </div>
            </div>

            {/* Row 1: School, Session, Reg No, Adm No, Reg Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-2.5 text-xs">
              <div className="md:col-span-2">
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  School / College
                </label>
                <select
                  value={form.schoolCollege}
                  onChange={(e) => handleChange("schoolCollege", e.target.value)}
                  className="w-full h-8 px-2 rounded-md bg-white border border-slate-300 text-slate-800 focus:outline-hidden focus:border-blue-500 font-medium"
                >
                  <option>Shree Ram Public School Kanhra (ANVAYROBO Campus)</option>
                  <option>Shree Ram Senior Secondary Wing</option>
                  <option>Shree Ram Early Childhood Academy</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">Session</label>
                <select
                  value={form.session}
                  onChange={(e) => handleChange("session", e.target.value)}
                  className="w-full h-8 px-2 rounded-md bg-white border border-slate-300 text-slate-800 focus:outline-hidden focus:border-blue-500 font-bold"
                >
                  <option>2026-2027</option>
                  <option>2025-2026</option>
                  <option>2027-2028 (Upcoming)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Admission No. <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.admissionNo}
                  onChange={(e) => handleChange("admissionNo", e.target.value)}
                  className="w-full h-8 px-2 rounded-md bg-white border border-slate-300 text-slate-900 font-bold focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Reg Date <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  value={form.regDate}
                  onChange={(e) => handleChange("regDate", e.target.value)}
                  className="w-full h-8 px-2 rounded-md bg-white border border-slate-300 text-slate-800 focus:outline-hidden focus:border-blue-500"
                />
              </div>
            </div>

            {/* Row 2: Search Student, Registration Type & Enquiry Type */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-2 text-xs">
              <div className="md:col-span-2">
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Registration Type
                </label>
                <select
                  value={form.registrationType}
                  onChange={(e) => handleChange("registrationType", e.target.value)}
                  className="w-full h-8 px-2 rounded-md bg-white border border-slate-300 text-slate-800 focus:outline-hidden focus:border-blue-500 font-medium"
                >
                  <option>Direct Admission</option>
                  <option>Provisional Admission</option>
                  <option>Admissions CRM Direct</option>
                  <option>RTE Quota (25%)</option>
                  <option>Transfer In</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Search Student (Existing Enquiries / Drafts)
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Enter enquiry ID, student name or mobile to pull data..."
                    value={studentSearchLookup}
                    onChange={(e) => setStudentSearchLookup(e.target.value)}
                    className="w-full h-8 pl-2 pr-7 rounded-md bg-slate-50 border border-slate-300 text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:border-blue-500"
                  />
                  <Search className="h-3.5 w-3.5 text-slate-400 absolute right-2 top-2.5 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Enquiry Type
                </label>
                <select
                  value={form.enquiryType}
                  onChange={(e) => handleChange("enquiryType", e.target.value)}
                  className="w-full h-8 px-2 rounded-md bg-white border border-slate-300 text-slate-800 focus:outline-hidden focus:border-blue-500 font-medium"
                >
                  <option>Visitors</option>
                  <option>Direct Admission</option>
                  <option>Phone / WhatsApp Enquiry</option>
                  <option>Online Portal</option>
                  <option>Staff Referral</option>
                </select>
              </div>
            </div>
          </div>

          {/* Right Top: Student Image Card */}
          <div className="shrink-0 flex items-start gap-2 pt-1 border-t xl:border-t-0 xl:border-l border-slate-200 xl:pl-4">
            <div className="text-center">
              <span className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                Student Image
              </span>
              <div className="h-24 w-20 rounded-md border border-slate-300 bg-slate-100 flex flex-col items-center justify-center overflow-hidden relative shadow-2xs">
                {hasPhoto ? (
                  <div className="flex flex-col items-center justify-center text-slate-400">
                    <User className="h-12 w-12 text-slate-400" />
                    <span className="text-[9px] text-slate-500 font-semibold mt-0.5">Preview</span>
                  </div>
                ) : (
                  <span className="text-[10px] text-slate-400">No Photo</span>
                )}
              </div>
            </div>

            {/* 3 Action Buttons on Right */}
            <div className="flex flex-col gap-1.5 pt-4">
              <button
                type="button"
                title="Send SMS / Email Alert"
                className="h-6.5 w-6.5 rounded-md bg-[#0288D1] hover:bg-[#0277BD] text-white flex items-center justify-center shadow-xs transition-colors cursor-pointer"
              >
                <Mail className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setHasPhoto(true)}
                title="Upload Photo / Webcam Capture"
                className="h-6.5 w-6.5 rounded-md bg-[#0288D1] hover:bg-[#0277BD] text-white flex items-center justify-center shadow-xs transition-colors cursor-pointer"
              >
                <Camera className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setHasPhoto(false)}
                title="Delete Photo"
                className="h-6.5 w-6.5 rounded-md bg-[#D32F2F] hover:bg-[#C62828] text-white flex items-center justify-center shadow-xs transition-colors cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 3. SUB-TABS STRIP */}
      <div className="flex items-center gap-1 border-b-2 border-[#0288D1] px-1">
        <button
          type="button"
          onClick={() => setActiveTab("main")}
          className={`px-4 py-1.5 text-xs font-bold rounded-t-lg transition-all cursor-pointer flex items-center gap-1.5 border-t border-x ${activeTab === "main"
              ? "bg-[#0288D1] text-white border-[#0288D1] shadow-xs"
              : "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200/80"
            }`}
        >
          <User className="h-3.5 w-3.5" />
          Main Info
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("parent")}
          className={`px-4 py-1.5 text-xs font-bold rounded-t-lg transition-all cursor-pointer flex items-center gap-1.5 border-t border-x ${activeTab === "parent"
              ? "bg-[#0288D1] text-white border-[#0288D1] shadow-xs"
              : "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200/80"
            }`}
        >
          <Users className="h-3.5 w-3.5" />
          Parent&apos;s Info
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("other")}
          className={`px-4 py-1.5 text-xs font-bold rounded-t-lg transition-all cursor-pointer flex items-center gap-1.5 border-t border-x ${activeTab === "other"
              ? "bg-[#0288D1] text-white border-[#0288D1] shadow-xs"
              : "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200/80"
            }`}
        >
          <FileText className="h-3.5 w-3.5" />
          Other Info &amp; Documents
        </button>
      </div>

      {/* 4. TAB CONTENTS CONTAINER */}
      <div className="bg-white rounded-b-xl border border-t-0 border-slate-200 p-4 space-y-4 shadow-xs">
        {/* ========================================================= */}
        {/* TAB 1: MAIN INFO                                         */}
        {/* ========================================================= */}
        {activeTab === "main" && (
          <div className="space-y-4">
            {/* SECTION 1: PERSONAL DETAILS & GOVERNMENT IDENTIFIERS */}
            <div className="border border-slate-200 rounded-lg p-3 relative">
              <span className="absolute -top-2.5 left-3 bg-white px-1.5 text-[11px] font-bold text-slate-800 flex items-center gap-1">
                <User className="h-3.5 w-3.5 text-[#0288D1]" /> Personal Details &amp; Government Mandates
              </span>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-2.5 text-xs pt-1">
                {/* Column 1 */}
                <div className="space-y-2">
                  <div className="flex items-center">
                    <label className="w-24 shrink-0 text-slate-700 font-medium text-[11px]">
                      Name <span className="text-rose-500 font-bold">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Student full name"
                      value={form.name}
                      onChange={(e) => handleChange("name", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-800 focus:outline-hidden focus:border-blue-500 font-semibold"
                    />
                  </div>

                  <div className="flex items-center">
                    <label className="w-24 shrink-0 text-slate-700 font-medium text-[11px]">
                      F&apos;Name <span className="text-rose-500 font-bold">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Father's full name"
                      value={form.fName}
                      onChange={(e) => handleChange("fName", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-800 focus:outline-hidden focus:border-blue-500"
                    />
                  </div>

                  <div className="flex items-center">
                    <label className="w-24 shrink-0 text-slate-700 font-medium text-[11px]">
                      M&apos;Name <span className="text-rose-500 font-bold">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Mother's full name"
                      value={form.mName}
                      onChange={(e) => handleChange("mName", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-800 focus:outline-hidden focus:border-blue-500"
                    />
                  </div>

                  <div className="flex items-center">
                    <label className="w-24 shrink-0 text-slate-700 font-medium text-[11px]">
                      Category
                    </label>
                    <select
                      value={form.category}
                      onChange={(e) => handleChange("category", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-800 focus:outline-hidden focus:border-blue-500 font-medium"
                    >
                      <option>--Select--</option>
                      <option>General</option>
                      <option>OBC</option>
                      <option>SC</option>
                      <option>ST</option>
                      <option>EWS / BPL</option>
                    </select>
                  </div>

                  <div className="flex items-center">
                    <label className="w-24 shrink-0 text-slate-700 font-medium text-[11px]">
                      Family ID (PPP)
                    </label>
                    <input
                      type="text"
                      placeholder="Parivar Pehchan Patra / PPP"
                      value={form.familyId}
                      onChange={(e) => handleChange("familyId", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-800 focus:outline-hidden focus:border-blue-500"
                    />
                  </div>

                  <div className="flex items-center">
                    <label className="w-24 shrink-0 text-slate-700 font-medium text-[11px]">
                      Birth Place
                    </label>
                    <input
                      type="text"
                      placeholder="City / District"
                      value={form.birthPlace}
                      onChange={(e) => handleChange("birthPlace", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-800 focus:outline-hidden focus:border-blue-500"
                    />
                  </div>
                </div>

                {/* Column 2 */}
                <div className="space-y-2">
                  <div className="flex items-center">
                    <label className="w-20 shrink-0 text-slate-700 font-medium text-[11px]">
                      Gender
                    </label>
                    <div className="flex items-center gap-4 text-slate-800">
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input
                          type="radio"
                          name="gender"
                          value="Male"
                          checked={form.gender === "Male"}
                          onChange={() => handleChange("gender", "Male")}
                          className="text-blue-600 focus:ring-0"
                        />
                        <span>Male</span>
                      </label>
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input
                          type="radio"
                          name="gender"
                          value="Female"
                          checked={form.gender === "Female"}
                          onChange={() => handleChange("gender", "Female")}
                          className="text-blue-600 focus:ring-0"
                        />
                        <span>Female</span>
                      </label>
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input
                          type="radio"
                          name="gender"
                          value="Other"
                          checked={form.gender === "Other"}
                          onChange={() => handleChange("gender", "Other")}
                          className="text-blue-600 focus:ring-0"
                        />
                        <span>Other</span>
                      </label>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <label className="w-20 shrink-0 text-slate-700 font-medium text-[11px]">
                      DOB <span className="text-rose-500 font-bold">*</span>
                    </label>
                    <input
                      type="date"
                      value={form.dob}
                      onChange={(e) => handleChange("dob", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-800 focus:outline-hidden focus:border-blue-500 font-semibold"
                    />
                    {calculatedAge && (
                      <span
                        title="Age as on 1st April 2026 (CBSE Guideline)"
                        className="px-2 py-1 rounded bg-teal-50 border border-teal-200 text-[#00BFA6] font-bold text-[10px] shrink-0 whitespace-nowrap"
                      >
                        {calculatedAge}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center">
                    <label className="w-20 shrink-0 text-slate-700 font-medium text-[11px]">
                      Blood Group
                    </label>
                    <select
                      value={form.bloodGroup}
                      onChange={(e) => handleChange("bloodGroup", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-900 font-bold focus:outline-hidden focus:border-blue-500"
                    >
                      <option>A+</option>
                      <option>A-</option>
                      <option>B+</option>
                      <option>B-</option>
                      <option>O+</option>
                      <option>O-</option>
                      <option>AB+</option>
                      <option>AB-</option>
                    </select>
                  </div>

                  <div className="flex items-center">
                    <label className="w-20 shrink-0 text-slate-700 font-medium text-[11px]">
                      Religion
                    </label>
                    <div className="flex items-center gap-1 w-full">
                      <select
                        value={form.religion}
                        onChange={(e) => handleChange("religion", e.target.value)}
                        className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-800 focus:outline-hidden focus:border-blue-500"
                      >
                        <option>--Select--</option>
                        <option>Hindu</option>
                        <option>Muslim</option>
                        <option>Sikh</option>
                        <option>Christian</option>
                        <option>Jain</option>
                        <option>Other</option>
                      </select>
                      <button
                        type="button"
                        title="Add Religion"
                        className="h-7.5 w-7 shrink-0 rounded-sm border border-slate-300 bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center">
                    <label className="w-20 shrink-0 text-slate-700 font-medium text-[11px]">
                      Caste
                    </label>
                    <div className="flex items-center gap-1 w-full">
                      <select
                        value={form.caste}
                        onChange={(e) => handleChange("caste", e.target.value)}
                        className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-800 focus:outline-hidden focus:border-blue-500"
                      >
                        <option>--Select--</option>
                        <option>General / Brahmin</option>
                        <option>Rajput</option>
                        <option>Jat</option>
                        <option>Yadav</option>
                        <option>Gupta / Bania</option>
                        <option>Other</option>
                      </select>
                      <button
                        type="button"
                        title="Add Caste"
                        className="h-7.5 w-7 shrink-0 rounded-sm border border-slate-300 bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center">
                    <label className="w-20 shrink-0 text-slate-700 font-medium text-[11px]">
                      CWSN (Sp. Needs)
                    </label>
                    <div className="flex items-center gap-2 w-full">
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={form.isCwsn}
                          onChange={(e) => handleChange("isCwsn", e.target.checked)}
                          className="rounded-xs text-blue-600 focus:ring-0"
                        />
                        <span className="font-semibold">{form.isCwsn ? "Yes" : "No"}</span>
                      </label>
                      {form.isCwsn && (
                        <select
                          value={form.cwsnDisabilityType}
                          onChange={(e) => handleChange("cwsnDisabilityType", e.target.value)}
                          className="w-full h-7 px-1.5 rounded-sm border border-slate-300 text-[11px] font-medium"
                        >
                          <option>Locomotor</option>
                          <option>Visual Impairment</option>
                          <option>Hearing Impairment</option>
                          <option>Dyslexia / Learning</option>
                          <option>Autism Spectrum</option>
                        </select>
                      )}
                    </div>
                  </div>
                </div>

                {/* Column 3: Govt Identifiers & Phone */}
                <div className="space-y-2">
                  <div className="flex items-center">
                    <label className="w-24 shrink-0 text-slate-700 font-medium text-[11px]">
                      Guardian Mob. <span className="text-rose-500 font-bold">*</span>
                    </label>
                    <input
                      type="tel"
                      placeholder="Primary 10-digit mobile"
                      value={form.guardianMob}
                      onChange={(e) => handleChange("guardianMob", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-800 font-semibold focus:outline-hidden focus:border-blue-500"
                    />
                  </div>

                  <div className="flex items-center">
                    <label className="w-24 shrink-0 text-slate-700 font-medium text-[11px]">
                      Aadhaar No.
                    </label>
                    <input
                      type="text"
                      placeholder="12 digit Aadhaar"
                      maxLength={14}
                      value={form.aadhaarNo}
                      onChange={(e) => handleChange("aadhaarNo", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-800 focus:outline-hidden focus:border-blue-500"
                    />
                  </div>

                  <div className="flex items-center">
                    <label className="w-24 shrink-0 text-slate-700 font-medium text-[11px] flex items-center gap-1">
                      APAAR ID
                      <span className="text-[9px] px-1 bg-blue-100 text-blue-700 font-extrabold rounded">NEP</span>
                    </label>
                    <input
                      type="text"
                      placeholder="12-digit One Nation ID"
                      maxLength={14}
                      value={form.apaarId}
                      onChange={(e) => handleChange("apaarId", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-800 focus:outline-hidden focus:border-blue-500"
                    />
                  </div>

                  <div className="flex items-center">
                    <label className="w-24 shrink-0 text-slate-700 font-medium text-[11px] flex items-center gap-1">
                      PEN Number
                      <span className="text-[9px] px-1 bg-teal-100 text-[#00BFA6] font-extrabold rounded">UDISE+</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Permanent Education No."
                      value={form.penNo}
                      onChange={(e) => handleChange("penNo", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-800 focus:outline-hidden focus:border-blue-500"
                    />
                  </div>

                  <div className="flex items-center">
                    <label className="w-24 shrink-0 text-slate-700 font-medium text-[11px]">
                      SRN Number
                    </label>
                    <input
                      type="text"
                      placeholder="State Registration No."
                      value={form.srnNo}
                      onChange={(e) => handleChange("srnNo", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-800 focus:outline-hidden focus:border-blue-500"
                    />
                  </div>

                  <div className="flex items-center">
                    <label className="w-24 shrink-0 text-slate-700 font-medium text-[11px]">
                      Nationality
                    </label>
                    <select
                      value={form.nationality}
                      onChange={(e) => handleChange("nationality", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-800 focus:outline-hidden focus:border-blue-500"
                    >
                      <option>Indian</option>
                      <option>NRI</option>
                      <option>Foreign National</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* SECTION 1.5: SIBLING IN-SCHOOL LINKING TABLE */}
            <div className="border border-slate-200 rounded-lg p-3 relative bg-slate-50/40">
              <div className="absolute -top-2.5 left-3 right-3 flex items-center justify-between">
                <span className="bg-white px-1.5 text-[11px] font-bold text-slate-800 flex items-center gap-1">
                  <Users className="h-3.5 w-3.5 text-[#00BFA6]" /> Sibling Details (Brothers / Sisters Currently Enrolled in School)
                </span>
                <button
                  type="button"
                  onClick={() => setIsAddSiblingModalOpen(true)}
                  className="bg-white px-2 py-0.5 rounded text-[11px] font-bold text-blue-600 hover:text-blue-700 border border-blue-200 hover:border-blue-300 flex items-center gap-1 shadow-2xs cursor-pointer"
                >
                  <Plus className="h-3 w-3" /> Add Sibling Detail
                </button>
              </div>

              <div className="pt-2">
                {siblings.length === 0 ? (
                  <div className="py-2.5 px-3 bg-white rounded border border-dashed border-slate-300 text-center text-xs text-slate-500 flex items-center justify-between">
                    <span>No siblings linked. Link existing brothers/sisters for automatic Sibling Fee Concession tracking.</span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setIsAddSiblingModalOpen(true)}
                      className="h-6 text-[11px] font-bold"
                    >
                      + Link Sibling
                    </Button>
                  </div>
                ) : (
                  <div className="overflow-x-auto bg-white rounded border border-slate-200">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-100 text-slate-600 font-bold uppercase text-[10px]">
                        <tr>
                          <th className="py-1.5 px-3">Adm No.</th>
                          <th className="py-1.5 px-3">Student Name</th>
                          <th className="py-1.5 px-3">Father Name</th>
                          <th className="py-1.5 px-3">Class &amp; Section</th>
                          <th className="py-1.5 px-3">Concession Status</th>
                          <th className="py-1.5 px-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {siblings.map((sib) => (
                          <tr key={sib.id} className="hover:bg-slate-50">
                            <td className="py-2 px-3 font-bold text-blue-600">{sib.admissionNo}</td>
                            <td className="py-2 px-3 font-semibold text-slate-900">{sib.name}</td>
                            <td className="py-2 px-3 text-slate-600">{sib.fatherName}</td>
                            <td className="py-2 px-3 font-medium text-slate-800">{sib.classSection}</td>
                            <td className="py-2 px-3">
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                15% Sibling Discount
                              </span>
                            </td>
                            <td className="py-2 px-3 text-right">
                              <button
                                type="button"
                                onClick={() => handleRemoveSibling(sib.id)}
                                className="text-slate-400 hover:text-rose-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {/* SECTION 2: ACADEMIC DETAILS, HOUSE ALLOTMENT & TRANSPORT */}
            <div className="border border-slate-200 rounded-lg p-3 relative">
              <span className="absolute -top-2.5 left-3 bg-white px-1.5 text-[11px] font-bold text-slate-800 flex items-center gap-1">
                <School className="h-3 w-3 text-[#0288D1]" /> Academic Details / House Allotment / Transport
              </span>

              <div className="space-y-3 pt-1">
                {/* Row 1: Academic Allocation (Class, Section, Stream, Roll No, Board) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 text-xs">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-700 mb-0.5">
                      Class / Course <span className="text-rose-500 font-bold">*</span>
                    </label>
                    <select
                      value={form.classCourse}
                      onChange={(e) => handleChange("classCourse", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-900 font-bold focus:outline-hidden focus:border-blue-500"
                    >
                      <option>Nursery</option>
                      <option>LKG</option>
                      <option>UKG</option>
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
                      <option>Class 11</option>
                      <option>Class 12</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-700 mb-0.5">
                      Section Allotment <span className="text-rose-500 font-bold">*</span>
                    </label>
                    <select
                      value={form.section}
                      onChange={(e) => handleChange("section", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-900 font-bold focus:outline-hidden focus:border-blue-500"
                    >
                      <option value="A">Section A (38/40 Enrolled)</option>
                      <option value="B">Section B (36/40 Enrolled)</option>
                      <option value="C">Section C (32/40 Enrolled)</option>
                      <option value="D">Section D (28/40 Enrolled)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-700 mb-0.5">
                      Stream (Class 11-12)
                    </label>
                    <select
                      value={form.stream}
                      disabled={!isSeniorSecondary}
                      onChange={(e) => handleChange("stream", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-900 font-medium disabled:bg-slate-100 disabled:text-slate-400 focus:outline-hidden focus:border-blue-500"
                    >
                      <option value="General">General / Not Applicable</option>
                      <option value="Science - PCM">Science - PCM (AI / Tech)</option>
                      <option value="Science - PCB">Science - PCB (Medical)</option>
                      <option value="Commerce">Commerce with Maths</option>
                      <option value="Humanities">Humanities &amp; Social Science</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-700 mb-0.5">
                      Class Roll No.
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 04"
                      value={form.rollNo}
                      onChange={(e) => handleChange("rollNo", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-900 font-bold focus:outline-hidden focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-700 mb-0.5">
                      Affiliation Board
                    </label>
                    <select
                      value={form.board}
                      onChange={(e) => handleChange("board", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-900 font-semibold focus:outline-hidden focus:border-blue-500"
                    >
                      <option>CBSE</option>
                      <option>ICSE</option>
                      <option>Haryana Board (BSEH)</option>
                      <option>IB / Cambridge</option>
                    </select>
                  </div>
                </div>

                {/* Row 2: Allot House, Optional Subject & Language */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs bg-slate-50/70 p-2.5 rounded-lg border border-slate-200">
                  {/* Allot House Dropdown with Color Pill & + Add House Button */}
                  <div>
                    <div className="flex items-center justify-between mb-0.5">
                      <label className="text-[11px] font-bold text-slate-800 flex items-center gap-1">
                        <Award className="h-3 w-3 text-amber-600" /> Allot House <span className="text-rose-500">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setIsAddHouseModalOpen(true)}
                        className="text-[10px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-0.5"
                      >
                        <Plus className="h-2.5 w-2.5" /> New House
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5 w-full">
                      <div className="relative flex-1">
                        <select
                          value={form.house}
                          onChange={(e) => handleChange("house", e.target.value)}
                          className="w-full h-7.5 pl-6 pr-2 rounded-sm border border-slate-300 bg-white text-slate-900 font-bold focus:outline-hidden focus:border-blue-500"
                        >
                          {houses.map((h) => (
                            <option key={h.id} value={h.name}>
                              {h.name}
                            </option>
                          ))}
                        </select>
                        <span
                          className={`absolute left-2 top-2.5 w-2.5 h-2.5 rounded-full ${selectedHouseObj.badgeColor}`}
                        />
                      </div>
                      <select
                        value={form.houseRole}
                        onChange={(e) => handleChange("houseRole", e.target.value)}
                        className="w-24 h-7.5 px-1 rounded-sm border border-slate-300 bg-white text-[11px] font-semibold text-slate-700"
                      >
                        <option value="Member">Member</option>
                        <option value="Captain">Captain</option>
                        <option value="Vice Captain">Vice Capt.</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-700 mb-0.5">
                      Optional / 6th Subject
                    </label>
                    <select
                      value={form.optionalSubject}
                      onChange={(e) => handleChange("optionalSubject", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 bg-white text-slate-900 font-semibold focus:outline-hidden"
                    >
                      <option>Computer Science &amp; AI</option>
                      <option>Physical Education &amp; Yoga</option>
                      <option>Applied Mathematics</option>
                      <option>Informatics Practices</option>
                      <option>Fine Arts &amp; Painting</option>
                      <option>None / Core Only</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-700 mb-0.5">
                      2nd / 3rd Language
                    </label>
                    <div className="grid grid-cols-2 gap-1">
                      <select
                        value={form.secondLanguage}
                        onChange={(e) => handleChange("secondLanguage", e.target.value)}
                        className="h-7.5 px-1.5 rounded-sm border border-slate-300 bg-white text-slate-800 text-[11px]"
                      >
                        <option>Hindi</option>
                        <option>Sanskrit</option>
                        <option>French</option>
                      </select>
                      <select
                        value={form.thirdLanguage}
                        onChange={(e) => handleChange("thirdLanguage", e.target.value)}
                        className="h-7.5 px-1.5 rounded-sm border border-slate-300 bg-white text-slate-800 text-[11px]"
                      >
                        <option>Sanskrit</option>
                        <option>German</option>
                        <option>Punjabi</option>
                        <option>None</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-col justify-center gap-1.5 pt-1">
                    <div className="flex items-center gap-3">
                      <label className="flex items-center gap-1 cursor-pointer text-slate-700 font-medium">
                        <input
                          type="checkbox"
                          checked={form.isProvisional}
                          onChange={(e) => handleChange("isProvisional", e.target.checked)}
                          className="rounded-xs text-blue-600 focus:ring-0"
                        />
                        <span>Provisional</span>
                      </label>
                      <label className="flex items-center gap-1 cursor-pointer text-slate-700 font-medium">
                        <input
                          type="checkbox"
                          checked={form.isMigration}
                          onChange={(e) => handleChange("isMigration", e.target.checked)}
                          className="rounded-xs text-blue-600 focus:ring-0"
                        />
                        <span>Migration</span>
                      </label>
                      <label className="flex items-center gap-1 cursor-pointer text-slate-700 font-medium">
                        <input
                          type="checkbox"
                          checked={form.isLateralEntry}
                          onChange={(e) => handleChange("isLateralEntry", e.target.checked)}
                          className="rounded-xs text-blue-600 focus:ring-0"
                        />
                        <span>Lateral</span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Row 3: Transport & Fee Months */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-2.5 text-xs pt-1 border-t border-slate-100">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-bold text-slate-800 flex items-center gap-1">
                        <Bus className="h-3 w-3 text-blue-600" /> School Bus Service
                      </label>
                      <label className="flex items-center gap-1 cursor-pointer text-xs font-semibold text-blue-700">
                        <input
                          type="checkbox"
                          checked={form.isTransportRequired}
                          onChange={(e) => handleChange("isTransportRequired", e.target.checked)}
                          className="rounded-xs text-blue-600"
                        />
                        <span>Transport Required</span>
                      </label>
                    </div>

                    <div className="flex items-center">
                      <label className="w-20 shrink-0 text-slate-700 font-medium text-[11px]">Area Zone</label>
                      <select
                        disabled={!form.isTransportRequired}
                        value={form.transportArea}
                        onChange={(e) => handleChange("transportArea", e.target.value)}
                        className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-800 disabled:bg-slate-100 focus:outline-hidden"
                      >
                        <option>Sector 14 Zone</option>
                        <option>City Center</option>
                        <option>North Bypass</option>
                        <option>Rural Belt East</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center">
                      <label className="w-20 shrink-0 text-slate-700 font-medium text-[11px]">Route / Bus</label>
                      <div className="grid grid-cols-2 gap-1 w-full">
                        <select
                          disabled={!form.isTransportRequired}
                          value={form.transportRoute}
                          onChange={(e) => handleChange("transportRoute", e.target.value)}
                          className="h-7.5 px-1.5 rounded-sm border border-slate-300 text-slate-800 disabled:bg-slate-100"
                        >
                          <option>Route 01</option>
                          <option>Route 02</option>
                          <option>Route 03</option>
                          <option>Route 04</option>
                        </select>
                        <select
                          disabled={!form.isTransportRequired}
                          value={form.busNo}
                          onChange={(e) => handleChange("busNo", e.target.value)}
                          className="h-7.5 px-1.5 rounded-sm border border-slate-300 text-slate-800 disabled:bg-slate-100"
                        >
                          <option>Bus 01</option>
                          <option>Bus 02</option>
                          <option>Bus 03</option>
                          <option>Bus 04</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center">
                      <label className="w-20 shrink-0 text-slate-700 font-medium text-[11px]">Bus Stop</label>
                      <select
                        disabled={!form.isTransportRequired}
                        value={form.busStop}
                        onChange={(e) => handleChange("busStop", e.target.value)}
                        className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-800 disabled:bg-slate-100"
                      >
                        <option>Main Gate Junction</option>
                        <option>Community Center</option>
                        <option>Metro Station Gate 2</option>
                        <option>Sector 14 Roundabout</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[11px] font-medium text-slate-700">
                        Fee: ₹{form.chargePerMonth}/mo ({selectedTransportMonthCount} Months)
                      </span>
                    </div>
                    <div className="grid grid-cols-6 gap-1 bg-slate-50 p-1.5 rounded-sm border border-slate-200">
                      {ACADEMIC_MONTHS.map((m) => (
                        <label
                          key={m.key}
                          className="flex items-center gap-1 text-[10.5px] cursor-pointer hover:text-blue-700"
                        >
                          <input
                            type="checkbox"
                            disabled={!form.isTransportRequired}
                            checked={!!form.transportMonths[m.key]}
                            onChange={() => toggleMonth(m.key)}
                            className="h-3 w-3 rounded-xs text-blue-600 focus:ring-0"
                          />
                          <span>{m.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* SECTION 3: PRESENT ADDRESS & PERMANENT ADDRESS */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Left Column: Present Address */}
              <div className="border border-slate-200 rounded-lg p-3 relative">
                <span className="absolute -top-2.5 left-3 bg-white px-1.5 text-[11px] font-bold text-slate-800 flex items-center gap-1">
                  <MapPin className="h-3 w-3 text-[#2563EB]" /> Present Address
                </span>

                <div className="space-y-2 text-xs pt-1">
                  <div className="flex items-center">
                    <label className="w-24 shrink-0 text-slate-700 font-medium text-[11px]">Address</label>
                    <input
                      type="text"
                      placeholder="Street, House No, Landmark"
                      value={form.presentAddress}
                      onChange={(e) => handleChange("presentAddress", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-800 focus:outline-hidden focus:border-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="flex items-center">
                      <label className="w-24 sm:w-20 shrink-0 text-slate-700 font-medium text-[11px]">
                        Village/Area <span className="text-rose-500 font-bold">*</span>
                      </label>
                      <div className="flex items-center gap-1 w-full">
                        <select
                          value={form.presentVillageArea}
                          onChange={(e) => handleChange("presentVillageArea", e.target.value)}
                          className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-800 focus:outline-hidden"
                        >
                          <option>Charkhi Ward 4</option>
                          <option>Kanhra Village</option>
                          <option>Sector 14</option>
                        </select>
                        <button
                          type="button"
                          className="h-7.5 w-6 shrink-0 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-sm flex items-center justify-center text-slate-600"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center">
                      <label className="w-16 shrink-0 text-slate-700 font-medium text-[11px]">State</label>
                      <select
                        value={form.presentState}
                        onChange={(e) => handleChange("presentState", e.target.value)}
                        className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-800 focus:outline-hidden font-medium"
                      >
                        <option>HARYANA</option>
                        <option>DELHI</option>
                        <option>PUNJAB</option>
                        <option>RAJASTHAN</option>
                        <option>UTTAR PRADESH</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="flex items-center">
                      <label className="w-24 sm:w-20 shrink-0 text-slate-700 font-medium text-[11px]">
                        Post Office
                      </label>
                      <select
                        value={form.presentPostOffice}
                        onChange={(e) => handleChange("presentPostOffice", e.target.value)}
                        className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-800 focus:outline-hidden"
                      >
                        <option>Head Post Office</option>
                        <option>Kanhra Branch</option>
                        <option>Station SO</option>
                      </select>
                    </div>

                    <div className="flex items-center">
                      <label className="w-16 shrink-0 text-slate-700 font-medium text-[11px]">Pin Code</label>
                      <input
                        type="text"
                        maxLength={6}
                        value={form.presentPinCode}
                        onChange={(e) => handleChange("presentPinCode", e.target.value)}
                        className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-800 focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="flex items-center">
                      <label className="w-24 sm:w-20 shrink-0 text-slate-700 font-medium text-[11px]">City</label>
                      <select
                        value={form.presentCity}
                        onChange={(e) => handleChange("presentCity", e.target.value)}
                        className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-800 focus:outline-hidden font-medium"
                      >
                        <option>CHARKHI DADRI</option>
                        <option>BHIWANI</option>
                        <option>GURUGRAM</option>
                        <option>ROHTAK</option>
                        <option>NEW DELHI</option>
                      </select>
                    </div>

                    <div className="flex items-center">
                      <label className="w-16 shrink-0 text-slate-700 font-medium text-[11px]">Phone No</label>
                      <input
                        type="tel"
                        value={form.presentPhoneNo}
                        onChange={(e) => handleChange("presentPhoneNo", e.target.value)}
                        className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-800 focus:outline-hidden"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Permanent Address */}
              <div className="border border-slate-200 rounded-lg p-3 relative">
                <div className="absolute -top-2.5 left-3 right-3 flex items-center justify-between">
                  <span className="bg-white px-1.5 text-[11px] font-bold text-slate-800 flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-emerald-600" /> Permanent Address
                  </span>

                  <label className="bg-white px-2 flex items-center gap-1.5 text-[11px] font-bold text-rose-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.sameAsPresentAddress}
                      onChange={(e) => handleChange("sameAsPresentAddress", e.target.checked)}
                      className="rounded-xs text-rose-600 focus:ring-0"
                    />
                    <span>Same as Present Address</span>
                  </label>
                </div>

                <div className="space-y-2 text-xs pt-1">
                  <div className="flex items-center">
                    <label className="w-24 shrink-0 text-slate-700 font-medium text-[11px]">Address</label>
                    <input
                      type="text"
                      disabled={form.sameAsPresentAddress}
                      value={form.permanentAddress}
                      onChange={(e) => handleChange("permanentAddress", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-800 disabled:bg-slate-100 disabled:text-slate-500 focus:outline-hidden"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="flex items-center">
                      <label className="w-24 sm:w-20 shrink-0 text-slate-700 font-medium text-[11px]">Village/Area</label>
                      <select
                        disabled={form.sameAsPresentAddress}
                        value={form.permanentVillageArea}
                        onChange={(e) => handleChange("permanentVillageArea", e.target.value)}
                        className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-800 disabled:bg-slate-100 disabled:text-slate-500 focus:outline-hidden"
                      >
                        <option>Charkhi Ward 4</option>
                        <option>Kanhra Village</option>
                        <option>Sector 14</option>
                      </select>
                    </div>

                    <div className="flex items-center">
                      <label className="w-16 shrink-0 text-slate-700 font-medium text-[11px]">State</label>
                      <select
                        disabled={form.sameAsPresentAddress}
                        value={form.permanentState}
                        onChange={(e) => handleChange("permanentState", e.target.value)}
                        className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-800 disabled:bg-slate-100 disabled:text-slate-500 focus:outline-hidden font-medium"
                      >
                        <option>HARYANA</option>
                        <option>DELHI</option>
                        <option>PUNJAB</option>
                        <option>RAJASTHAN</option>
                        <option>UTTAR PRADESH</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="flex items-center">
                      <label className="w-24 sm:w-20 shrink-0 text-slate-700 font-medium text-[11px]">Post Office</label>
                      <select
                        disabled={form.sameAsPresentAddress}
                        value={form.permanentPostOffice}
                        onChange={(e) => handleChange("permanentPostOffice", e.target.value)}
                        className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-800 disabled:bg-slate-100 disabled:text-slate-500 focus:outline-hidden"
                      >
                        <option>Head Post Office</option>
                        <option>Kanhra Branch</option>
                        <option>Station SO</option>
                      </select>
                    </div>

                    <div className="flex items-center">
                      <label className="w-16 shrink-0 text-slate-700 font-medium text-[11px]">Pin Code</label>
                      <input
                        type="text"
                        maxLength={6}
                        disabled={form.sameAsPresentAddress}
                        value={form.permanentPinCode}
                        onChange={(e) => handleChange("permanentPinCode", e.target.value)}
                        className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-800 disabled:bg-slate-100 disabled:text-slate-500 focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="flex items-center">
                      <label className="w-24 sm:w-20 shrink-0 text-slate-700 font-medium text-[11px]">City</label>
                      <select
                        disabled={form.sameAsPresentAddress}
                        value={form.permanentCity}
                        onChange={(e) => handleChange("permanentCity", e.target.value)}
                        className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-800 disabled:bg-slate-100 disabled:text-slate-500 focus:outline-hidden font-medium"
                      >
                        <option>CHARKHI DADRI</option>
                        <option>BHIWANI</option>
                        <option>GURUGRAM</option>
                        <option>ROHTAK</option>
                        <option>NEW DELHI</option>
                      </select>
                    </div>

                    <div className="flex items-center">
                      <label className="w-16 shrink-0 text-slate-700 font-medium text-[11px]">Phone No</label>
                      <input
                        type="tel"
                        disabled={form.sameAsPresentAddress}
                        value={form.permanentPhoneNo}
                        onChange={(e) => handleChange("permanentPhoneNo", e.target.value)}
                        className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-800 disabled:bg-slate-100 disabled:text-slate-500 focus:outline-hidden"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* SECTION 4: REFERRED BY */}
            <div className="border border-slate-200 rounded-lg p-3 relative">
              <span className="absolute -top-2.5 left-3 bg-white px-1.5 text-[11px] font-bold text-slate-800">
                Referred By / Entrance Assessment
              </span>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs pt-1">
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-0.5">Name:</label>
                  <input
                    type="text"
                    placeholder="Referrer / Staff name"
                    value={form.referredByName}
                    onChange={(e) => handleChange("referredByName", e.target.value)}
                    className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-800 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-0.5">Contact No:</label>
                  <input
                    type="tel"
                    placeholder="Referrer mobile"
                    value={form.referredByContact}
                    onChange={(e) => handleChange("referredByContact", e.target.value)}
                    className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-800 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-0.5">Date of test:</label>
                  <input
                    type="date"
                    value={form.dateOfTest}
                    onChange={(e) => handleChange("dateOfTest", e.target.value)}
                    className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-800 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-0.5">Remarks:</label>
                  <input
                    type="text"
                    placeholder="Evaluation feedback or notes"
                    value={form.remarks}
                    onChange={(e) => handleChange("remarks", e.target.value)}
                    className="w-full h-7.5 px-2 rounded-sm border border-slate-300 text-slate-800 focus:outline-hidden"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 2: PARENT'S INFO                                     */}
        {/* ========================================================= */}
        {activeTab === "parent" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Father Information Card */}
              <div className="border border-slate-200 rounded-lg p-3 relative">
                <span className="absolute -top-2.5 left-3 bg-white px-1.5 text-[11px] font-bold text-slate-800 flex items-center gap-1">
                  <User className="h-3 w-3 text-blue-600" /> Father Details
                </span>

                <div className="space-y-2 text-xs pt-1">
                  <div className="flex items-center">
                    <label className="w-28 shrink-0 text-slate-700 font-medium">Qualification:</label>
                    <input
                      type="text"
                      value={form.fatherQualification}
                      onChange={(e) => handleChange("fatherQualification", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                    />
                  </div>

                  <div className="flex items-center">
                    <label className="w-28 shrink-0 text-slate-700 font-medium">Occupation:</label>
                    <input
                      type="text"
                      value={form.fatherOccupation}
                      onChange={(e) => handleChange("fatherOccupation", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                    />
                  </div>

                  <div className="flex items-center">
                    <label className="w-28 shrink-0 text-slate-700 font-medium">Organization:</label>
                    <input
                      type="text"
                      value={form.fatherOrg}
                      onChange={(e) => handleChange("fatherOrg", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                    />
                  </div>

                  <div className="flex items-center">
                    <label className="w-28 shrink-0 text-slate-700 font-medium">Annual Income:</label>
                    <input
                      type="text"
                      value={form.fatherIncome}
                      onChange={(e) => handleChange("fatherIncome", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 font-semibold"
                    />
                  </div>

                  <div className="flex items-center">
                    <label className="w-28 shrink-0 text-slate-700 font-medium">Office Address:</label>
                    <input
                      type="text"
                      value={form.fatherOfficeAddress}
                      onChange={(e) => handleChange("fatherOfficeAddress", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                    />
                  </div>
                </div>
              </div>

              {/* Mother Information Card */}
              <div className="border border-slate-200 rounded-lg p-3 relative">
                <span className="absolute -top-2.5 left-3 bg-white px-1.5 text-[11px] font-bold text-slate-800 flex items-center gap-1">
                  <User className="h-3 w-3 text-pink-600" /> Mother Details
                </span>

                <div className="space-y-2 text-xs pt-1">
                  <div className="flex items-center">
                    <label className="w-28 shrink-0 text-slate-700 font-medium">Qualification:</label>
                    <input
                      type="text"
                      value={form.motherQualification}
                      onChange={(e) => handleChange("motherQualification", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                    />
                  </div>

                  <div className="flex items-center">
                    <label className="w-28 shrink-0 text-slate-700 font-medium">Occupation:</label>
                    <input
                      type="text"
                      value={form.motherOccupation}
                      onChange={(e) => handleChange("motherOccupation", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                    />
                  </div>

                  <div className="flex items-center">
                    <label className="w-28 shrink-0 text-slate-700 font-medium">Organization:</label>
                    <input
                      type="text"
                      value={form.motherOrg}
                      onChange={(e) => handleChange("motherOrg", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                    />
                  </div>

                  <div className="flex items-center">
                    <label className="w-28 shrink-0 text-slate-700 font-medium">Annual Income:</label>
                    <input
                      type="text"
                      value={form.motherIncome}
                      onChange={(e) => handleChange("motherIncome", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300 font-semibold"
                    />
                  </div>

                  <div className="flex items-center">
                    <label className="w-28 shrink-0 text-slate-700 font-medium">Office Address:</label>
                    <input
                      type="text"
                      value={form.motherOfficeAddress}
                      onChange={(e) => handleChange("motherOfficeAddress", e.target.value)}
                      className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Local Guardian & Emergency Contact */}
            <div className="border border-slate-200 rounded-lg p-3 relative">
              <span className="absolute -top-2.5 left-3 bg-white px-1.5 text-[11px] font-bold text-slate-800">
                Local Guardian / Emergency Contact
              </span>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pt-1">
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-0.5">
                    Emergency Contact Person:
                  </label>
                  <input
                    type="text"
                    value={form.emergencyContactPerson}
                    onChange={(e) => handleChange("emergencyContactPerson", e.target.value)}
                    className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-0.5">
                    Emergency Contact Number:
                  </label>
                  <input
                    type="tel"
                    value={form.emergencyContactPhone}
                    onChange={(e) => handleChange("emergencyContactPhone", e.target.value)}
                    className="w-full h-7.5 px-2 rounded-sm border border-slate-300 font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-0.5">
                    Guardian Relationship:
                  </label>
                  <select
                    value={form.guardianRelation}
                    onChange={(e) => handleChange("guardianRelation", e.target.value)}
                    className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                  >
                    <option>Father</option>
                    <option>Mother</option>
                    <option>Local Guardian</option>
                    <option>Grandparent</option>
                    <option>Other</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 3: OTHER INFO & DOCUMENTS                            */}
        {/* ========================================================= */}
        {activeTab === "other" && (
          <div className="space-y-4">
            {/* Previous Schooling */}
            <div className="border border-slate-200 rounded-lg p-3 relative">
              <span className="absolute -top-2.5 left-3 bg-white px-1.5 text-[11px] font-bold text-slate-800 flex items-center gap-1">
                <School className="h-3 w-3 text-amber-600" /> Previous Academic History &amp; TC
              </span>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pt-1">
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-0.5">
                    Previous School Name:
                  </label>
                  <input
                    type="text"
                    value={form.previousSchool}
                    onChange={(e) => handleChange("previousSchool", e.target.value)}
                    className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-0.5">Board:</label>
                  <select
                    value={form.previousBoard}
                    onChange={(e) => handleChange("previousBoard", e.target.value)}
                    className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                  >
                    <option>CBSE</option>
                    <option>ICSE</option>
                    <option>State Board</option>
                    <option>IB / Cambridge</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-0.5">
                    Last Class Attended:
                  </label>
                  <input
                    type="text"
                    value={form.previousClass}
                    onChange={(e) => handleChange("previousClass", e.target.value)}
                    className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-0.5">
                    Marks / Percentage:
                  </label>
                  <input
                    type="text"
                    value={form.previousMarksPercentage}
                    onChange={(e) => handleChange("previousMarksPercentage", e.target.value)}
                    className="w-full h-7.5 px-2 rounded-sm border border-slate-300 font-bold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-0.5">TC Number:</label>
                  <input
                    type="text"
                    value={form.previousTcNo}
                    onChange={(e) => handleChange("previousTcNo", e.target.value)}
                    className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-0.5">TC Issue Date:</label>
                  <input
                    type="date"
                    value={form.previousTcDate}
                    onChange={(e) => handleChange("previousTcDate", e.target.value)}
                    className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                  />
                </div>
              </div>
            </div>

            {/* Health & Medical Information */}
            <div className="border border-slate-200 rounded-lg p-3 relative">
              <span className="absolute -top-2.5 left-3 bg-white px-1.5 text-[11px] font-bold text-slate-800 flex items-center gap-1">
                <HeartPulse className="h-3 w-3 text-rose-600" /> Health &amp; Medical Details
              </span>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pt-1">
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 mb-0.5">Known Allergies:</label>
                  <input
                    type="text"
                    value={form.allergies}
                    onChange={(e) => handleChange("allergies", e.target.value)}
                    className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-[11px] font-medium text-slate-700 mb-0.5">
                    Identification Mark (Mole / Scar):
                  </label>
                  <input
                    type="text"
                    value={form.identificationMark}
                    onChange={(e) => handleChange("identificationMark", e.target.value)}
                    className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                  />
                </div>
              </div>
            </div>

            {/* Document Checklist */}
            <div className="border border-slate-200 rounded-lg p-3 relative">
              <span className="absolute -top-2.5 left-3 bg-white px-1.5 text-[11px] font-bold text-slate-800">
                Documents Submitted Checklist
              </span>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 text-xs pt-1">
                {Object.entries(form.docs).map(([docKey, isChecked]) => (
                  <label
                    key={docKey}
                    className="flex items-center gap-2 p-1.5 rounded-sm hover:bg-slate-50 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={(e) => {
                        const updatedDocs = { ...form.docs, [docKey]: e.target.checked };
                        setForm((p) => ({ ...p, docs: updatedDocs }));
                      }}
                      className="rounded-xs text-blue-600 focus:ring-0"
                    />
                    <span className="capitalize text-slate-700">
                      {docKey.replace(/([A-Z])/g, " $1")}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 5. BOTTOM COMMAND & ACTION BAR */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-3 shadow-md flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button href="/academics/students" variant="outline" size="sm">
            Back to Student Directory
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            leftIcon={<RotateCcw className="h-3.5 w-3.5 text-slate-500" />}
          >
            Reset Form
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleSave("print")}
            leftIcon={<Printer className="h-4 w-4 text-slate-600" />}
          >
            Save &amp; Print Form
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => handleSave("fee")}
            leftIcon={<CreditCard className="h-4 w-4 text-[#00BFA6]" />}
          >
            Save &amp; Collect Fee
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => handleSave("save")}
            leftIcon={<Save className="h-4 w-4" />}
            className="bg-[#00897B] hover:bg-[#00796B] border-none text-white font-bold"
          >
            Save &amp; Confirm Admission (F2)
          </Button>
        </div>
      </div>

      {/* SUCCESS CONFIRMATION MODAL */}
      <Modal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        title="Student Admission Confirmed"
        size="md"
      >
        <div className="space-y-4 py-2">
          <div className="flex items-center gap-3 p-3 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-200">
            <CheckCircle2 className="h-7 w-7 text-emerald-600 shrink-0" />
            <div>
              <h4 className="font-bold text-sm">Admission Record Generated Successfully</h4>
              <p className="text-xs text-emerald-700">
                The student has been enrolled into the Student Information System with permanent identity.
              </p>
            </div>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl space-y-2 text-xs border border-slate-200">
            <div className="flex justify-between">
              <span className="text-slate-500">Permanent Registration No:</span>
              <span className="font-bold text-slate-900">{generatedAdmissionNo}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Student Name:</span>
              <span className="font-bold text-slate-900">{form.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Class &amp; Section:</span>
              <span className="font-bold text-slate-900">
                {form.classCourse} - Section {form.section} ({form.session})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Allotted House:</span>
              <span className="font-bold text-blue-700">{form.house}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Parent / Guardian:</span>
              <span className="font-semibold text-slate-800">{form.fName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Guardian Mobile:</span>
              <span className="font-semibold text-slate-800">{form.guardianMob}</span>
            </div>
          </div>

          {/* Scannable Hardware QR Preview */}
          <div className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-xl shadow-2xs">
            <div className="p-1 bg-white border border-slate-300 rounded-lg shrink-0">
              <QRCodeImage
                value={generatedAdmissionNo}
                size={68}
                darkColor="#081B4B"
                alt={`QR Code for ${generatedAdmissionNo}`}
              />
            </div>
            <div className="text-xs space-y-1">
              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                <span>Scannable ID Card QR Generated</span>
                <span className="px-1.5 py-0.2 bg-teal-50 text-[#00BFA6] border border-teal-200 rounded text-[10px] font-bold">
                  Active
                </span>
              </div>
              <p className="text-slate-500 text-[11px] leading-tight">
                Instantly scannable by <strong>Posiflow Model T-6900</strong> &amp; <strong>Realtime Pro 304 Mini</strong> biometric terminals.
              </p>
              <div className="flex items-center gap-2 font-mono text-[10.5px]">
                <span className="text-slate-400">Scanner Code:</span>
                <span className="font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
                  {generatedAdmissionNo}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-slate-100">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setShowSuccessModal(false);
                window.print();
              }}
              leftIcon={<Printer className="h-4 w-4" />}
            >
              Print Slip
            </Button>
            <Link
              href={`/academics/students/${createdStudentId}/id-card`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors"
            >
              <IdCard className="h-4 w-4" />
              <span>Print ID Card with QR</span>
            </Link>
            <Link
              href={`/attendance/kiosk?autoScan=${encodeURIComponent(generatedAdmissionNo)}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs transition-colors"
            >
              <ScanLine className="h-4 w-4" />
              <span>Test Gate Scanner</span>
            </Link>
          </div>
        </div>
      </Modal>

      {/* ADD CUSTOM HOUSE MODAL */}
      <Modal
        isOpen={isAddHouseModalOpen}
        onClose={() => setIsAddHouseModalOpen(false)}
        title="Add School House (Custom House Master)"
      >
        <form onSubmit={handleAddNewHouse} className="space-y-4">
          <p className="text-xs text-slate-600">
            Configure a new school house for extracurricular competitions, sports, and cultural points.
          </p>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              House Name (e.g. Shivaji, Tagore, Raman, Ashoka, Ruby)
            </label>
            <input
              type="text"
              value={newHouseName}
              onChange={(e) => setNewHouseName(e.target.value)}
              placeholder="e.g. Shivaji"
              required
              className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs font-semibold focus:outline-hidden focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">House Color Theme</label>
            <div className="grid grid-cols-5 gap-2">
              {[
                { name: "Red", bg: "bg-rose-500" },
                { name: "Blue", bg: "bg-blue-500" },
                { name: "Green", bg: "bg-emerald-500" },
                { name: "Yellow", bg: "bg-amber-500" },
                { name: "Purple", bg: "bg-purple-500" },
              ].map((c) => (
                <button
                  type="button"
                  key={c.name}
                  onClick={() => setNewHouseColor(c.name)}
                  className={`flex flex-col items-center p-2 rounded-lg border transition-all cursor-pointer ${newHouseColor === c.name
                      ? "border-blue-600 bg-blue-50/50 ring-2 ring-blue-500/20"
                      : "border-slate-200 hover:border-slate-300"
                    }`}
                >
                  <span className={`w-4 h-4 rounded-full ${c.bg} mb-1`} />
                  <span className="text-[11px] font-bold text-slate-700">{c.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsAddHouseModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              <Plus className="h-4 w-4 mr-1" /> Add House
            </Button>
          </div>
        </form>
      </Modal>

      {/* ADD SIBLING MODAL */}
      <Modal
        isOpen={isAddSiblingModalOpen}
        onClose={() => setIsAddSiblingModalOpen(false)}
        title="Link Enrolled Sibling"
      >
        <div className="space-y-3">
          <p className="text-xs text-slate-600">
            Select or search a brother/sister currently studying in this school. Linking enables sibling concessions.
          </p>

          <div className="relative">
            <input
              type="text"
              placeholder="Search by student name or admission number..."
              value={siblingSearchQuery}
              onChange={(e) => setSiblingSearchQuery(e.target.value)}
              className="w-full h-8.5 pl-8 pr-3 text-xs rounded-lg border border-slate-300 focus:outline-hidden focus:border-blue-500"
            />
            <Search className="h-4 w-4 text-slate-400 absolute left-2.5 top-2.5" />
          </div>

          <div className="max-h-60 overflow-y-auto space-y-1.5 border border-slate-200 rounded-lg p-2">
            {MOCK_STUDENTS.filter(
              (s) =>
                s.fullName.toLowerCase().includes(siblingSearchQuery.toLowerCase()) ||
                s.admissionNumber.toLowerCase().includes(siblingSearchQuery.toLowerCase())
            )
              .slice(0, 5)
              .map((student) => (
                <div
                  key={student.id}
                  className="flex items-center justify-between p-2 rounded-md hover:bg-slate-50 border border-slate-100 text-xs"
                >
                  <div>
                    <h5 className="font-bold text-slate-900">{student.fullName}</h5>
                    <p className="text-[11px] text-slate-500">
                      {student.admissionNumber} • {student.currentClass} - Sec {student.currentSection}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleAddSiblingFromStudent(student)}
                    className="h-7 text-xs font-bold text-blue-600 border-blue-200 hover:bg-blue-50"
                  >
                    Select
                  </Button>
                </div>
              ))}
          </div>

          <div className="flex justify-end pt-2 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsAddSiblingModalOpen(false)}
            >
              Close
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
