"use client";

import React, { useState } from "react";
import {
  User,
  Search,
  Upload,
  Download,
  Camera,
  Trash2,
  Save,
  Printer,
  RotateCcw,
  Plus,
  CreditCard,
  Building2,
  BookOpen,
  Briefcase,
  IdCard,
  Bus,
  CheckCircle2,
  FileCheck,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { ErpQuickNav } from "@/components/common/ErpQuickNav";

const TEACHING_SUBJECTS = [
  "HINDI",
  "ENGLISH",
  "MATHEMATICS",
  "EVS",
  "SCIENCE",
  "PHYSICS",
  "CHEMISTRY",
  "BIOLOGY",
  "SOCIAL STUDIES",
  "COMPUTER / AI",
  "SANSKRIT",
  "ECONOMICS",
  "ROBOTICS & STEM",
  "PHYSICAL EDUCATION",
];

const EXISTING_STAFF_MOCK = [
  {
    code: "101",
    name: "Dr. Vikram Sethi",
    group: "Teaching - Senior PGT",
    mobile: "+91 98101 22334",
    email: "vikram.sethi@anvayrobo.edu",
    qualification: "Ph.D in Physics, M.Ed",
    specialization: "Physics & Advanced Mechanics",
    doj: "2018-04-01",
    subjects: ["PHYSICS", "SCIENCE"],
  },
  {
    code: "102",
    name: "Mrs. Sunita Sharma",
    group: "Teaching - TGT",
    mobile: "+91 98712 34567",
    email: "sunita.sharma@anvayrobo.edu",
    qualification: "M.Sc Mathematics, B.Ed",
    specialization: "Pure Mathematics",
    doj: "2019-07-15",
    subjects: ["MATHEMATICS"],
  },
  {
    code: "115",
    name: "Mr. Rajesh Kumar",
    group: "Administration",
    mobile: "+91 98111 55667",
    email: "rajesh.kumar@anvayrobo.edu",
    qualification: "MBA, B.Com",
    specialization: "Institutional Accounts",
    doj: "2020-02-01",
    subjects: [],
  },
];

export const EmployeeMasterFormView: React.FC = () => {
  // Search lookup query for existing employees
  const [searchQuery, setSearchQuery] = useState("");
  const [hasPhoto, setHasPhoto] = useState(true);

  // Active side panel modal
  const [activeSideModal, setActiveSideModal] = useState<string | null>(null);

  // Success Modal
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [savedEmpId, setSavedEmpId] = useState("");

  // Form State matching CampusPro EmployeeMaster exactly
  const [form, setForm] = useState({
    school: "Shree Ram Public School Kanhra",
    employeeName: "Aditya Verma",
    employeeCode: "130",
    group: "Teaching",
    status: "Active",
    dob: "1988-08-14",
    gender: "Male" as "Male" | "Female",
    bloodGroup: "B+",
    religion: "Hindu",
    nationality: "Indian",
    category: "General",
    fatherName: "Sh. Ramesh Chandra Verma",
    maritalStatus: "Married",
    spouseName: "Pooja Verma",
    mobileNo: "+91 98123 45678",
    emailId: "aditya.verma@anvayrobo.edu",
    qualification: "Post Graduate (M.Sc, B.Ed)",
    professionalQualification: "CTET Qualified, Advanced Robotics Certified",
    specialization: "Computer Science & Robotics",
    teacherId: "TCH-2026-088",
    registrationNo: "REG-EMP-130",
    salaryRegisterSrNo: "SR-042",
    aadhaarNo: "4829-1029-4402",
    appSession: "2026-2027",
    dateOfJoining: "2024-04-01",
    pfMarks: "PF/HR/40291/008",

    // Address
    presentAddress: "House No 12, Officers Colony",
    city: "CHARKHI DADRI",
    state: "HARYANA",
    pincode: "127306",

    // Salary Structure
    basicPay: "45000",
    da: "18000",
    hra: "9000",
    specialAllowance: "5000",
    bankName: "State Bank of India",
    accountNo: "30491029482",
    ifscCode: "SBIN0001429",

    // Subjects Selection
    subjects: {
      "COMPUTER / AI": true,
      "ROBOTICS & STEM": true,
      SCIENCE: true,
    } as Record<string, boolean>,
  });

  const handleChange = (field: string, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const toggleSubject = (subjectName: string) => {
    setForm((prev) => ({
      ...prev,
      subjects: {
        ...prev.subjects,
        [subjectName]: !prev.subjects[subjectName],
      },
    }));
  };

  // Lookup existing employee
  const handleSelectExistingStaff = (staff: typeof EXISTING_STAFF_MOCK[0]) => {
    setForm((prev) => ({
      ...prev,
      employeeName: staff.name,
      employeeCode: staff.code,
      group: staff.group.startsWith("Teaching") ? "Teaching" : "Administration",
      mobileNo: staff.mobile,
      emailId: staff.email,
      qualification: staff.qualification,
      specialization: staff.specialization,
      dateOfJoining: staff.doj,
      subjects: staff.subjects.reduce(
        (acc, s) => ({ ...acc, [s]: true }),
        {} as Record<string, boolean>
      ),
    }));
    setSearchQuery("");
  };

  const handleSave = () => {
    if (!form.employeeName.trim() || !form.mobileNo.trim()) {
      alert("Please fill all mandatory fields (*): Employee Name, Employee Code, and Mobile No.");
      return;
    }
    setSavedEmpId(`EMP-${form.employeeCode}`);
    setShowSuccessModal(true);
  };

  const handleReset = () => {
    if (confirm("Reset employee form?")) {
      window.location.reload();
    }
  };

  return (
    <div className="space-y-3 pb-12 font-sans select-none" suppressHydrationWarning>
      {/* 1. TOP QUICK ACTION PILL BAR */}
      <ErpQuickNav activeModule="employee-master" />

      {/* 2. TOP HEADER STRIP: School, Employee Code, Search, Import/Export */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-xs" suppressHydrationWarning>
        <div className="flex flex-col lg:flex-row gap-3 items-start justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-[#00897B]" />
            <h2 className="text-sm font-bold text-slate-800 tracking-tight">
              Employee Master / Staff Records
            </h2>
            <div className="text-xs font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200">
              Last empno/empcode 129
            </div>
          </div>

          {/* Import / Export Template Buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveSideModal("import")}
              className="px-2.5 py-1 text-xs font-medium rounded-md bg-[#0288D1] hover:bg-[#0277BD] text-white flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Upload className="h-3 w-3" />
              <span>Import Employee</span>
            </button>

            <button
              type="button"
              onClick={() => alert("Downloading Employee Master CSV Template...")}
              className="px-2.5 py-1 text-xs font-medium rounded-md bg-[#00897B] hover:bg-[#00796B] text-white flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Download className="h-3 w-3" />
              <span>Export Template</span>
            </button>
          </div>
        </div>

        {/* Top Controls Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-2.5 text-xs pt-3">
          <div className="md:col-span-2">
            <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
              School
            </label>
            <select
              value={form.school}
              onChange={(e) => handleChange("school", e.target.value)}
              className="w-full h-8 px-2 rounded-md bg-white border border-slate-300 text-slate-800 font-medium focus:outline-hidden focus:border-teal-500"
            >
              <option>Shree Ram Public School Kanhra</option>
              <option>ANVAYROBO Model International School</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
              Search Employee (Lookup Code, Name or Mobile)
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="Type name or code (e.g. Vikram Sethi, 101, Sunita)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-8 pl-2 pr-8 rounded-md bg-slate-50 border border-slate-300 text-slate-800 focus:bg-white focus:outline-hidden focus:border-teal-500"
              />
              <Search className="h-3.5 w-3.5 text-slate-400 absolute right-2.5 top-2.5 pointer-events-none" />

              {/* Autocomplete Dropdown */}
              {searchQuery.trim() && (
                <div className="absolute top-9 left-0 right-0 bg-white border border-slate-200 rounded-lg shadow-xl z-30 max-h-48 overflow-y-auto">
                  {EXISTING_STAFF_MOCK.filter(
                    (s) =>
                      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      s.code.includes(searchQuery)
                  ).map((s) => (
                    <div
                      key={s.code}
                      onClick={() => handleSelectExistingStaff(s)}
                      className="p-2 hover:bg-teal-50 cursor-pointer border-b border-slate-100 flex items-center justify-between"
                    >
                      <div>
                        <span className="font-bold text-slate-900">{s.name}</span>
                        <span className="text-[10px] text-slate-500 ml-2">Code: {s.code} • {s.group}</span>
                      </div>
                      <span className="text-[10px] text-teal-700 font-semibold">{s.specialization}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
              Employee Name <span className="text-rose-500 font-bold">*</span>
            </label>
            <input
              type="text"
              value={form.employeeName}
              onChange={(e) => handleChange("employeeName", e.target.value)}
              className="w-full h-8 px-2 rounded-md border border-slate-300 text-slate-900 font-semibold focus:outline-hidden focus:border-teal-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
              Employee Code <span className="text-rose-500 font-bold">*</span>
            </label>
            <input
              type="text"
              value={form.employeeCode}
              onChange={(e) => handleChange("employeeCode", e.target.value)}
              className="w-full h-8 px-2 rounded-md border border-slate-300 text-slate-900 font-bold focus:outline-hidden focus:border-teal-500"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
              Group <span className="text-rose-500 font-bold">*</span>
            </label>
            <div className="flex items-center gap-1">
              <select
                value={form.group}
                onChange={(e) => handleChange("group", e.target.value)}
                className="w-full h-8 px-2 rounded-md border border-slate-300 text-slate-800 font-medium focus:outline-hidden focus:border-teal-500"
              >
                <option>Teaching</option>
                <option>Non-Teaching</option>
                <option>Administration &amp; Accounts</option>
                <option>Transport &amp; Logistics</option>
                <option>Support &amp; Security</option>
              </select>
              <button
                type="button"
                className="h-8 w-8 shrink-0 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-md flex items-center justify-center text-slate-600"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
              Status
            </label>
            <select
              value={form.status}
              onChange={(e) => handleChange("status", e.target.value)}
              className="w-full h-8 px-2 rounded-md border border-slate-300 text-emerald-700 font-bold focus:outline-hidden focus:border-teal-500"
            >
              <option>Active</option>
              <option>On Probation</option>
              <option>On Leave</option>
              <option>Relieved</option>
            </select>
          </div>
        </div>
      </div>

      {/* 3. MAIN FORM & SIDE ACTION DRAWER LAYOUT */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-3 items-start">
        {/* Left 3 Columns: Personal, Professional & Subject Allocation */}
        <div className="xl:col-span-3 space-y-3">
          {/* PERSONAL DETAILS PANEL */}
          <div className="bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-xs relative">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block pb-2 border-b border-slate-100 mb-2.5">
              Personal Details
            </span>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5 text-xs">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Date Of Birth
                </label>
                <input
                  type="date"
                  value={form.dob}
                  onChange={(e) => handleChange("dob", e.target.value)}
                  className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Gender
                </label>
                <div className="flex items-center gap-3 pt-1">
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input
                      type="radio"
                      name="gender"
                      value="Male"
                      checked={form.gender === "Male"}
                      onChange={() => handleChange("gender", "Male")}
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
                    />
                    <span>Female</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Blood Group
                </label>
                <select
                  value={form.bloodGroup}
                  onChange={(e) => handleChange("bloodGroup", e.target.value)}
                  className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                >
                  <option>--Blood Group--</option>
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

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Religion
                </label>
                <div className="flex items-center gap-1">
                  <select
                    value={form.religion}
                    onChange={(e) => handleChange("religion", e.target.value)}
                    className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                  >
                    <option>Hindu</option>
                    <option>Muslim</option>
                    <option>Sikh</option>
                    <option>Christian</option>
                    <option>Jain</option>
                  </select>
                  <button type="button" className="h-7.5 w-6 shrink-0 bg-slate-100 border border-slate-300 rounded-sm flex items-center justify-center">
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Nationality
                </label>
                <div className="flex items-center gap-1">
                  <select
                    value={form.nationality}
                    onChange={(e) => handleChange("nationality", e.target.value)}
                    className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                  >
                    <option>Indian</option>
                    <option>NRI</option>
                    <option>Foreigner</option>
                  </select>
                  <button type="button" className="h-7.5 w-6 shrink-0 bg-slate-100 border border-slate-300 rounded-sm flex items-center justify-center">
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Category
                </label>
                <div className="flex items-center gap-1">
                  <select
                    value={form.category}
                    onChange={(e) => handleChange("category", e.target.value)}
                    className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                  >
                    <option>General</option>
                    <option>OBC</option>
                    <option>SC</option>
                    <option>ST</option>
                  </select>
                  <button type="button" className="h-7.5 w-6 shrink-0 bg-slate-100 border border-slate-300 rounded-sm flex items-center justify-center">
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Father Name
                </label>
                <input
                  type="text"
                  value={form.fatherName}
                  onChange={(e) => handleChange("fatherName", e.target.value)}
                  className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Marital Status
                </label>
                <div className="flex items-center gap-1">
                  <select
                    value={form.maritalStatus}
                    onChange={(e) => handleChange("maritalStatus", e.target.value)}
                    className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                  >
                    <option>Married</option>
                    <option>Single</option>
                    <option>Divorced</option>
                  </select>
                  <button type="button" className="h-7.5 w-6 shrink-0 bg-slate-100 border border-slate-300 rounded-sm flex items-center justify-center">
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Spouse Name
                </label>
                <input
                  type="text"
                  value={form.spouseName}
                  onChange={(e) => handleChange("spouseName", e.target.value)}
                  className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Mobile No <span className="text-rose-500 font-bold">*</span>
                </label>
                <input
                  type="tel"
                  value={form.mobileNo}
                  onChange={(e) => handleChange("mobileNo", e.target.value)}
                  className="w-full h-7.5 px-2 rounded-sm border border-slate-300 font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Email Id
                </label>
                <input
                  type="email"
                  value={form.emailId}
                  onChange={(e) => handleChange("emailId", e.target.value)}
                  className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Qualification
                </label>
                <div className="flex items-center gap-1">
                  <select
                    value={form.qualification}
                    onChange={(e) => handleChange("qualification", e.target.value)}
                    className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                  >
                    <option>Post Graduate (M.Sc, B.Ed)</option>
                    <option>Post Graduate (M.Tech)</option>
                    <option>Ph.D in Education</option>
                    <option>Graduate (B.A, B.Ed)</option>
                    <option>Graduate (B.Com)</option>
                  </select>
                  <button type="button" className="h-7.5 w-6 shrink-0 bg-slate-100 border border-slate-300 rounded-sm flex items-center justify-center">
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Professional Qualification
                </label>
                <input
                  type="text"
                  value={form.professionalQualification}
                  onChange={(e) => handleChange("professionalQualification", e.target.value)}
                  className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Specialization
                </label>
                <input
                  type="text"
                  value={form.specialization}
                  onChange={(e) => handleChange("specialization", e.target.value)}
                  className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Teacher Id
                </label>
                <input
                  type="text"
                  value={form.teacherId}
                  onChange={(e) => handleChange("teacherId", e.target.value)}
                  className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Registration No
                </label>
                <input
                  type="text"
                  value={form.registrationNo}
                  onChange={(e) => handleChange("registrationNo", e.target.value)}
                  className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Salary Register Sr No
                </label>
                <input
                  type="text"
                  value={form.salaryRegisterSrNo}
                  onChange={(e) => handleChange("salaryRegisterSrNo", e.target.value)}
                  className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Aadhaar No
                </label>
                <input
                  type="text"
                  maxLength={14}
                  value={form.aadhaarNo}
                  onChange={(e) => handleChange("aadhaarNo", e.target.value)}
                  className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  App Session
                </label>
                <select
                  value={form.appSession}
                  onChange={(e) => handleChange("appSession", e.target.value)}
                  className="w-full h-7.5 px-2 rounded-sm border border-slate-300 font-medium"
                >
                  <option>2026-2027</option>
                  <option>2025-2026</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  Date Of Joining <span className="text-rose-500 font-bold">*</span>
                </label>
                <input
                  type="date"
                  value={form.dateOfJoining}
                  onChange={(e) => handleChange("dateOfJoining", e.target.value)}
                  className="w-full h-7.5 px-2 rounded-sm border border-slate-300 font-semibold"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-[11px] font-medium text-slate-600 mb-0.5">
                  PF Marks / UAN / Provident Fund No
                </label>
                <input
                  type="text"
                  value={form.pfMarks}
                  onChange={(e) => handleChange("pfMarks", e.target.value)}
                  className="w-full h-7.5 px-2 rounded-sm border border-slate-300"
                />
              </div>
            </div>
          </div>

          {/* SUBJECTS CHECKBOX GRID */}
          <div className="bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-2">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5 text-teal-600" />
                Teaching Subjects Allocation
              </span>
              <span className="text-[11px] text-slate-500">
                {Object.values(form.subjects).filter(Boolean).length} Subjects Selected
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 text-xs">
              {TEACHING_SUBJECTS.map((sub) => {
                const isSelected = !!form.subjects[sub];
                return (
                  <label
                    key={sub}
                    className={`flex items-center gap-2 p-1.5 rounded-md border cursor-pointer transition-all ${
                      isSelected
                        ? "bg-teal-50 border-teal-300 text-teal-900 font-bold"
                        : "bg-slate-50/60 border-slate-200 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSubject(sub)}
                      className="rounded-xs text-teal-600 focus:ring-0"
                    />
                    <span className="text-[11px]">{sub}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right 1 Column: Staff Photo Card + Action Links Flyout */}
        <div className="space-y-3">
          {/* Photo Box */}
          <div className="bg-white rounded-xl border border-slate-200/90 p-3 text-center shadow-xs">
            <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block mb-2">
              Staff Photograph
            </span>

            <div className="mx-auto h-32 w-28 rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 flex flex-col items-center justify-center relative overflow-hidden">
              {hasPhoto ? (
                <div className="flex flex-col items-center justify-center text-slate-400">
                  <User className="h-16 w-16 text-slate-400" />
                  <span className="text-[10px] text-slate-500 font-medium mt-1">Verified Photo</span>
                </div>
              ) : (
                <span className="text-xs text-slate-400">Upload Image</span>
              )}
            </div>

            <div className="flex items-center justify-center gap-2 mt-3">
              <button
                type="button"
                onClick={() => setHasPhoto(true)}
                title="Camera Capture"
                className="h-7 w-7 rounded-md bg-[#0288D1] hover:bg-[#0277BD] text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <Camera className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setHasPhoto(false)}
                title="Delete Photo"
                className="h-7 w-7 rounded-md bg-[#D32F2F] hover:bg-[#C62828] text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Quick Action Navigation Links (From legacy CampusPro sidebar) */}
          <div className="bg-white rounded-xl border border-slate-200/90 p-3 shadow-xs space-y-1">
            <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block pb-1 border-b border-slate-100 mb-1">
              Quick Operations
            </span>

            {[
              { id: "address", label: "Address Details", icon: Building2 },
              { id: "official", label: "Official Details", icon: Briefcase },
              { id: "salary", label: "Salary Details", icon: CreditCard },
              { id: "documents", label: "Document Details", icon: FileCheck },
              { id: "id-card", label: "Print Staff ID Card", icon: IdCard },
              { id: "joining-letter", label: "Print Joining Letter", icon: Printer },
              { id: "experience-letter", label: "Print Experience Letter", icon: Printer },
              { id: "transport", label: "Allot Transport Route", icon: Bus },
            ].map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.id}
                  type="button"
                  onClick={() => setActiveSideModal(action.id)}
                  className="w-full text-left px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-teal-700 flex items-center justify-between transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Icon className="h-3.5 w-3.5 text-slate-400" />
                    {action.label}
                  </span>
                  <span className="text-slate-400 font-mono text-[10px]">&gt;</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. BOTTOM COMMAND ACTION BAR */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-3 shadow-md flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={handleReset} leftIcon={<RotateCcw className="h-3.5 w-3.5 text-slate-500" />}>
            Clear Form
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setActiveSideModal("relieve")}
            className="text-amber-700 border-amber-300 hover:bg-amber-50"
          >
            Relieve Employee
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={handleSave}
            leftIcon={<Save className="h-4 w-4" />}
            className="bg-[#00897B] hover:bg-[#00796B] border-none text-white font-bold"
          >
            Save Employee (F2)
          </Button>
        </div>
      </div>

      {/* SUCCESS CONFIRMATION MODAL */}
      <Modal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        title="Employee Record Saved"
        size="md"
      >
        <div className="space-y-4 py-2 text-xs">
          <div className="flex items-center gap-3 p-3 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-200">
            <CheckCircle2 className="h-7 w-7 text-emerald-600 shrink-0" />
            <div>
              <h4 className="font-bold text-sm">Staff Profile Successfully Updated</h4>
              <p className="text-xs text-emerald-700">
                Employee record is active and linked across Payroll, Attendance, and Timetable.
              </p>
            </div>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl space-y-2 border border-slate-200">
            <div className="flex justify-between">
              <span className="text-slate-500">Employee Code:</span>
              <span className="font-bold text-slate-900">{savedEmpId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Employee Name:</span>
              <span className="font-bold text-slate-900">{form.employeeName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Department / Group:</span>
              <span className="font-bold text-slate-900">{form.group}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Specialization:</span>
              <span className="font-semibold text-slate-800">{form.specialization}</span>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setShowSuccessModal(false);
                window.print();
              }}
              leftIcon={<Printer className="h-4 w-4" />}
            >
              Print Staff Slip
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setShowSuccessModal(false)}
            >
              Done
            </Button>
          </div>
        </div>
      </Modal>

      {/* SIDE FLYOUT ACTION MODAL */}
      {activeSideModal && (
        <Modal
          isOpen={!!activeSideModal}
          onClose={() => setActiveSideModal(null)}
          title={`Staff Action — ${activeSideModal.toUpperCase()}`}
          size="md"
        >
          <div className="space-y-4 py-2 text-xs">
            {activeSideModal === "salary" && (
              <div className="space-y-2.5">
                <p className="font-semibold text-slate-700">Monthly Payroll &amp; Bank Account</p>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] text-slate-500">Basic Pay</label>
                    <input type="text" value={`₹${form.basicPay}`} readOnly className="w-full h-8 px-2 bg-slate-50 border rounded-md font-bold" />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-500">DA (Dearness Allowance)</label>
                    <input type="text" value={`₹${form.da}`} readOnly className="w-full h-8 px-2 bg-slate-50 border rounded-md font-bold" />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-500">Bank Name</label>
                    <input type="text" value={form.bankName} readOnly className="w-full h-8 px-2 bg-slate-50 border rounded-md" />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-500">Account No</label>
                    <input type="text" value={form.accountNo} readOnly className="w-full h-8 px-2 bg-slate-50 border rounded-md font-mono" />
                  </div>
                </div>
              </div>
            )}

            {activeSideModal === "id-card" && (
              <div className="text-center p-4 border rounded-xl bg-slate-50 space-y-2">
                <IdCard className="h-10 w-10 text-teal-600 mx-auto" />
                <h4 className="font-bold text-slate-800">Staff Biometric Identity Card</h4>
                <p className="text-xs text-slate-500">
                  Ready to print for {form.employeeName} ({form.employeeCode}).
                </p>
                <Button size="sm" onClick={() => window.print()} leftIcon={<Printer className="h-4 w-4" />}>
                  Print ID Card
                </Button>
              </div>
            )}

            {activeSideModal === "import" && (
              <div className="space-y-3">
                <p className="text-slate-600">Upload CSV / Excel file to bulk import staff records:</p>
                <input type="file" accept=".csv,.xlsx" className="w-full p-2 border border-dashed rounded-lg bg-slate-50 text-xs" />
                <Button size="sm" onClick={() => setActiveSideModal(null)} className="w-full">
                  Process Import
                </Button>
              </div>
            )}

            {activeSideModal !== "salary" && activeSideModal !== "id-card" && activeSideModal !== "import" && (
              <div className="p-4 bg-slate-50 border rounded-xl text-center space-y-2">
                <CheckCircle2 className="h-8 w-8 text-teal-600 mx-auto" />
                <p className="font-semibold text-slate-800">Operation Ready: {activeSideModal}</p>
                <p className="text-slate-500">Data linked to ANVAYROBO Staff HR database.</p>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <Button size="sm" variant="outline" onClick={() => setActiveSideModal(null)}>
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
