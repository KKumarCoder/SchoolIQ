"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  User,
  Briefcase,
  GraduationCap,
  FileText,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  ShieldCheck,
  Camera,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StaffNav } from "@/components/staff/StaffNav";
import { MOCK_DEPARTMENTS, MOCK_DESIGNATIONS } from "@/data/staff/mockData";

export const StaffRegistrationWizardView: React.FC = () => {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 5;

  // Form State
  const [formData, setFormData] = useState({
    // Step 1: Personal
    fullName: "",
    gender: "Male",
    dateOfBirth: "1990-05-15",
    bloodGroup: "O+",
    phone: "",
    email: "",
    aadhaarNumber: "",
    panNumber: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    emergencyContactRelationship: "Spouse",
    residentialAddress: "",
    residentialCity: "Charkhi Dadri",
    residentialState: "Haryana",
    residentialPincode: "127306",
    permanentAddressSame: true,
    permanentAddress: "",

    // Step 2: Professional
    employeeId: "EMP-2026-0143",
    code: "143",
    category: "Teaching",
    department: "Department of Science",
    designation: "Post Graduate Teacher (PGT)",
    employmentType: "Full-time",
    joiningDate: "2026-11-04",
    reportingManager: "Dr. Arvind Swaminathan (Principal)",
    workLocation: "Main Campus (Kanhea Wing)",
    biometricId: "BIO-143",

    // Step 3: Qualifications & Experience
    highestQualification: "M.Sc., B.Ed.",
    institution: "Delhi University",
    specialization: "Physics",
    passingYear: "2015",
    totalExperienceYears: "6",
    previousEmployer: "St. Xavier's Senior Secondary School",
    selectedSubjects: ["Physics", "STEM Innovation"],
    certifications: "CTET Qualified, CBSE Pedagogy Certified",

    // Step 4: Documents mock flags
    docResume: true,
    docDegree: true,
    docIdentity: true,
    docAddress: true,
    docExperience: false,
    docContract: true,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);

  // Subject options
  const SUBJECT_OPTIONS = [
    "Physics",
    "Chemistry",
    "Biology",
    "Mathematics",
    "Computer Science",
    "Artificial Intelligence",
    "English Core",
    "Hindi",
    "Social Studies",
    "History & Civics",
    "Physical Education",
    "Vedic Mathematics",
    "Art & Craft",
  ];

  const handleToggleSubject = (sub: string) => {
    setFormData((prev) => {
      const exists = prev.selectedSubjects.includes(sub);
      return {
        ...prev,
        selectedSubjects: exists
          ? prev.selectedSubjects.filter((s) => s !== sub)
          : [...prev.selectedSubjects, sub],
      };
    });
  };

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleSubmit = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccessModalOpen(true);
    }, 900);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <PageHeader
        title="Staff & Faculty Onboarding"
        subtitle="Universal registration wizard with multi-level credential collection, document compliance, and single-identity creation."
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Staff & HR", href: "/staff" },
          { label: "Staff Directory", href: "/staff/directory" },
          { label: "Onboard New Staff" },
        ]}
      />

      <StaffNav />

      {/* Stepper Progress Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
        <div className="flex items-center justify-between">
          {[
            { step: 1, label: "Personal Information", icon: User },
            { step: 2, label: "Professional Details", icon: Briefcase },
            { step: 3, label: "Qualifications & Subject", icon: GraduationCap },
            { step: 4, label: "Document Dossier", icon: FileText },
            { step: 5, label: "Review & Issue ID", icon: ShieldCheck },
          ].map((item, idx) => {
            const Icon = item.icon;
            const isCompleted = currentStep > item.step;
            const isCurrent = currentStep === item.step;

            return (
              <React.Fragment key={item.step}>
                <div className="flex flex-col items-center gap-1.5 flex-1">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                      isCompleted
                        ? "bg-emerald-600 text-white shadow-2xs"
                        : isCurrent
                        ? "bg-electric-blue text-white ring-4 ring-blue-100 shadow-2xs"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {isCompleted ? <CheckCircle2 className="h-5 w-5" /> : <Icon className="h-4 w-4" />}
                  </div>
                  <span
                    className={`text-[11px] font-semibold text-center hidden md:block ${
                      isCurrent ? "text-deep-navy font-bold" : isCompleted ? "text-emerald-700" : "text-slate-400"
                    }`}
                  >
                    {item.label}
                  </span>
                </div>
                {idx < 4 && (
                  <div
                    className={`h-0.5 flex-1 transition-all -mt-5 md:-mt-4 ${
                      currentStep > idx + 1 ? "bg-emerald-500" : "bg-slate-200"
                    }`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Step Contents */}
      <Card className="shadow-2xs border-slate-200">
        <CardContent className="p-6">
          {/* STEP 1: PERSONAL INFORMATION */}
          {currentStep === 1 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-deep-navy">Step 1: Personal & Demographic Information</h3>
                  <p className="text-xs text-slate-500">Provide legal name, contact credentials, and verified identity numbers.</p>
                </div>
                <span className="text-xs font-bold text-slate-400">Step 1 of 5</span>
              </div>

              {/* Photo Upload Avatar Card */}
              <div className="flex items-center gap-6 p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="w-20 h-20 rounded-full bg-white border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 hover:border-blue-400 cursor-pointer overflow-hidden relative group">
                  <Camera className="h-6 w-6 text-slate-400 group-hover:scale-110 transition-transform" />
                  <span className="text-[10px] mt-1 font-medium">Photo</span>
                </div>
                <div>
                  <div className="text-xs font-bold text-deep-navy">Employee Passport Photograph</div>
                  <p className="text-[11px] text-slate-500 mt-0.5">JPEG, PNG or WebP up to 5MB. Clear face view for ID card and biometric terminal profile.</p>
                  <button className="mt-2 text-xs font-semibold text-electric-blue hover:underline">
                    Browse File or Capture via Webcam
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Full Legal Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="e.g. Dr. Raghavendra Rao"
                    className="w-full p-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-100 focus:border-electric-blue"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Gender</label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 bg-white focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Date of Birth</label>
                  <input
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Blood Group</label>
                  <select
                    value={formData.bloodGroup}
                    onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 bg-white focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Mobile Phone Number <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 98XXX XXXXX"
                    className="w-full p-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Official / Personal Email <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="raghavendra@schooliq.anvayrobo.edu"
                    className="w-full p-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Aadhaar UIDAI Number</label>
                  <input
                    type="text"
                    value={formData.aadhaarNumber}
                    onChange={(e) => setFormData({ ...formData, aadhaarNumber: e.target.value })}
                    placeholder="XXXX XXXX XXXX"
                    className="w-full p-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">PAN Card Number</label>
                  <input
                    type="text"
                    value={formData.panNumber}
                    onChange={(e) => setFormData({ ...formData, panNumber: e.target.value })}
                    placeholder="ABCDE1234F"
                    className="w-full p-2.5 rounded-lg border border-slate-200 uppercase focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Emergency Contact Person</label>
                  <input
                    type="text"
                    value={formData.emergencyContactName}
                    onChange={(e) => setFormData({ ...formData, emergencyContactName: e.target.value })}
                    placeholder="Spouse or Parent Name"
                    className="w-full p-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              {/* Address Details */}
              <div className="pt-2">
                <label className="block font-semibold text-slate-700 mb-1 text-xs">Residential Address</label>
                <textarea
                  rows={2}
                  value={formData.residentialAddress}
                  onChange={(e) => setFormData({ ...formData, residentialAddress: e.target.value })}
                  placeholder="House / Flat No, Street, Landmark..."
                  className="w-full p-2.5 text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>
          )}

          {/* STEP 2: PROFESSIONAL INFORMATION */}
          {currentStep === 2 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-deep-navy">Step 2: Professional & Cadre Allocation</h3>
                  <p className="text-xs text-slate-500">Designation, department association, biometric registration, and reporting lines.</p>
                </div>
                <span className="text-xs font-bold text-slate-400">Step 2 of 5</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">System Employee ID</label>
                  <input
                    type="text"
                    readOnly
                    value={formData.employeeId}
                    className="w-full p-2.5 rounded-lg border border-slate-200 bg-slate-100 text-slate-600 font-mono font-bold cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Staff Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 bg-white focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="Teaching">Teaching Faculty</option>
                    <option value="Non-Teaching">Non-Teaching Staff</option>
                    <option value="Administrative">Administrative Officer</option>
                    <option value="Support">Support & Logistics</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Department</label>
                  <select
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 bg-white focus:ring-2 focus:ring-blue-100"
                  >
                    {MOCK_DEPARTMENTS.map((dept) => (
                      <option key={dept.id} value={dept.name}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Designation</label>
                  <select
                    value={formData.designation}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 bg-white focus:ring-2 focus:ring-blue-100"
                  >
                    {MOCK_DESIGNATIONS.map((desig) => (
                      <option key={desig.id} value={desig.title}>
                        {desig.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Employment Type</label>
                  <select
                    value={formData.employmentType}
                    onChange={(e) => setFormData({ ...formData, employmentType: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 bg-white focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="Full-time">Full-time Regular</option>
                    <option value="Probation">On Probation (6 Months)</option>
                    <option value="Contract">Fixed Term Contract (1 Year)</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Guest Lecturer">Guest Lecturer</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Official Joining Date</label>
                  <input
                    type="date"
                    value={formData.joiningDate}
                    onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Reporting Manager</label>
                  <input
                    type="text"
                    value={formData.reportingManager}
                    onChange={(e) => setFormData({ ...formData, reportingManager: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Campus Location</label>
                  <input
                    type="text"
                    value={formData.workLocation}
                    onChange={(e) => setFormData({ ...formData, workLocation: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Biometric Terminal Device ID</label>
                  <input
                    type="text"
                    value={formData.biometricId}
                    onChange={(e) => setFormData({ ...formData, biometricId: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 font-mono focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: QUALIFICATIONS & TEACHING SUBJECTS */}
          {currentStep === 3 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-deep-navy">Step 3: Academic Qualifications & Teaching Specializations</h3>
                  <p className="text-xs text-slate-500">Degree details, past tenures, and subject tags for timetable allocation.</p>
                </div>
                <span className="text-xs font-bold text-slate-400">Step 3 of 5</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Highest Degree / Qualification</label>
                  <input
                    type="text"
                    value={formData.highestQualification}
                    onChange={(e) => setFormData({ ...formData, highestQualification: e.target.value })}
                    placeholder="e.g. M.Sc., Ph.D., B.Ed."
                    className="w-full p-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Awarding University / Institution</label>
                  <input
                    type="text"
                    value={formData.institution}
                    onChange={(e) => setFormData({ ...formData, institution: e.target.value })}
                    placeholder="e.g. University of Delhi"
                    className="w-full p-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Specialization / Major Subject</label>
                  <input
                    type="text"
                    value={formData.specialization}
                    onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                    placeholder="e.g. Nuclear Physics"
                    className="w-full p-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Total Past Experience (Years)</label>
                  <input
                    type="number"
                    value={formData.totalExperienceYears}
                    onChange={(e) => setFormData({ ...formData, totalExperienceYears: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">Previous School / Organization</label>
                  <input
                    type="text"
                    value={formData.previousEmployer}
                    onChange={(e) => setFormData({ ...formData, previousEmployer: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              {/* Subject Badges Multi-Select */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5 text-xs">
                  Allocatable Teaching Subjects (Click to select multiple)
                </label>
                <div className="flex flex-wrap gap-2">
                  {SUBJECT_OPTIONS.map((sub) => {
                    const isSelected = formData.selectedSubjects.includes(sub);
                    return (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => handleToggleSubject(sub)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                          isSelected
                            ? "bg-electric-blue text-white shadow-2xs font-bold"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {isSelected ? `✓ ${sub}` : `+ ${sub}`}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1 text-xs">Certifications & Accreditations</label>
                <input
                  type="text"
                  value={formData.certifications}
                  onChange={(e) => setFormData({ ...formData, certifications: e.target.value })}
                  placeholder="CTET Paper II, CBSE Pedagogical Leadership..."
                  className="w-full p-2.5 text-xs rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>
          )}

          {/* STEP 4: DOCUMENTS DOSSIER */}
          {currentStep === 4 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-deep-navy">Step 4: Mandatory Document Dossier</h3>
                  <p className="text-xs text-slate-500">Attach KYC proofs, academic transcripts, and background clearance documents.</p>
                </div>
                <span className="text-xs font-bold text-slate-400">Step 4 of 5</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { key: "docResume", title: "Comprehensive Curriculum Vitae (Resume)", req: true },
                  { key: "docDegree", title: "Highest Degree Certificate & B.Ed. Marksheet", req: true },
                  { key: "docIdentity", title: "Government Identity Proof (Aadhaar / PAN / Passport)", req: true },
                  { key: "docAddress", title: "Permanent Address Proof (Voter ID / Electricity Bill)", req: true },
                  { key: "docExperience", title: "Previous Relieving Letter & Service Certificate", req: false },
                  { key: "docContract", title: "Signed SchoolIQ Code of Conduct & Child Protection Deed", req: true },
                ].map((doc) => {
                  const isAttached = formData[doc.key as keyof typeof formData] as boolean;

                  return (
                    <div
                      key={doc.key}
                      className="p-3.5 rounded-xl border border-slate-200 bg-white flex items-center justify-between hover:border-blue-200 transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                            isAttached ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-400"
                          }`}
                        >
                          <FileText className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-800">
                            {doc.title} {doc.req && <span className="text-rose-500">*</span>}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {isAttached ? "Uploaded & Ready (PDF)" : "Pending upload"}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setFormData({
                            ...formData,
                            [doc.key]: !isAttached,
                          })
                        }
                        className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                          isAttached
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                            : "bg-blue-50 text-blue-700 hover:bg-blue-100"
                        }`}
                      >
                        {isAttached ? "Attached" : "Upload File"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 5: REVIEW & ISSUE ID */}
          {currentStep === 5 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-deep-navy">Step 5: Review & Issue Permanent Employee Identity</h3>
                  <p className="text-xs text-slate-500">Verify all entries before committing to the single-identity database.</p>
                </div>
                <span className="text-xs font-bold text-slate-400">Step 5 of 5</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* ID Badge Preview */}
                <div className="p-4 rounded-xl border border-blue-200 bg-linear-to-b from-blue-50/50 to-white flex flex-col items-center text-center shadow-2xs">
                  <div className="w-20 h-20 rounded-full bg-slate-200 border-2 border-electric-blue flex items-center justify-center font-bold text-slate-600 text-xl">
                    {formData.fullName ? formData.fullName.charAt(0) : "E"}
                  </div>
                  <h4 className="font-bold text-deep-navy text-sm mt-3">{formData.fullName || "New Employee"}</h4>
                  <div className="text-xs text-electric-blue font-semibold">{formData.designation}</div>
                  <div className="text-[11px] text-slate-500">{formData.department}</div>

                  <div className="mt-4 pt-3 border-t border-slate-200 w-full space-y-1.5 text-xs text-left">
                    <div className="flex justify-between">
                      <span className="text-slate-400">ID:</span>
                      <span className="font-mono font-bold text-deep-navy">{formData.employeeId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Biometric:</span>
                      <span className="font-mono text-slate-600">{formData.biometricId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Status:</span>
                      <span className="font-semibold text-emerald-600">Ready to Activate</span>
                    </div>
                  </div>
                </div>

                {/* Details Breakdown */}
                <div className="md:col-span-2 space-y-4 text-xs">
                  <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                    <div className="font-bold text-deep-navy flex justify-between">
                      <span>Personal Information</span>
                      <button onClick={() => setCurrentStep(1)} className="text-electric-blue hover:underline">Edit</button>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-slate-600">
                      <div>Name: <strong className="text-slate-800">{formData.fullName || "—"}</strong></div>
                      <div>Phone: <strong className="text-slate-800">{formData.phone || "—"}</strong></div>
                      <div>Email: <strong className="text-slate-800">{formData.email || "—"}</strong></div>
                      <div>DOB: <strong className="text-slate-800">{formData.dateOfBirth}</strong></div>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                    <div className="font-bold text-deep-navy flex justify-between">
                      <span>Professional Allocation</span>
                      <button onClick={() => setCurrentStep(2)} className="text-electric-blue hover:underline">Edit</button>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-slate-600">
                      <div>Department: <strong className="text-slate-800">{formData.department}</strong></div>
                      <div>Type: <strong className="text-slate-800">{formData.employmentType}</strong></div>
                      <div>Joining: <strong className="text-slate-800">{formData.joiningDate}</strong></div>
                      <div>Manager: <strong className="text-slate-800">{formData.reportingManager}</strong></div>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                    <div className="font-bold text-deep-navy flex justify-between">
                      <span>Allocated Subjects & Qualifications</span>
                      <button onClick={() => setCurrentStep(3)} className="text-electric-blue hover:underline">Edit</button>
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {formData.selectedSubjects.map((s) => (
                        <span key={s} className="px-2 py-0.5 rounded-md bg-blue-100 text-blue-800 font-semibold text-[11px]">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Confirmation terms */}
              <div className="p-3 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 text-xs flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#00BFA6] shrink-0" />
                <span>
                  By confirming, this staff record is registered under ANVAYROBO single-identity and is instantly available for Academics, Timetable, and Biometric Attendance.
                </span>
              </div>
            </div>
          )}

          {/* Wizard Action Footer */}
          <div className="mt-8 pt-4 border-t border-slate-200 flex items-center justify-between">
            <Button
              variant="outline"
              size="sm"
              onClick={handleBack}
              disabled={currentStep === 1}
              leftIcon={<ArrowLeft className="h-4 w-4" />}
            >
              Previous Step
            </Button>

            {currentStep < totalSteps ? (
              <Button
                variant="primary"
                size="sm"
                onClick={handleNext}
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                Proceed to Step {currentStep + 1}
              </Button>
            ) : (
              <Button
                variant="primary"
                size="sm"
                onClick={handleSubmit}
                disabled={isSubmitting}
                leftIcon={<ShieldCheck className="h-4 w-4" />}
              >
                {isSubmitting ? "Issuing Employee Identity..." : "Confirm & Create Staff Profile"}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Success Modal */}
      {isSuccessModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 text-center space-y-4 shadow-xl animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="h-10 w-10" />
            </div>
            <h3 className="text-lg font-bold text-deep-navy">Staff Onboarded Successfully!</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Employee record for <strong>{formData.fullName || "Faculty Member"}</strong> has been registered with ID{" "}
              <span className="font-mono font-bold text-electric-blue">{formData.employeeId}</span>. Single-identity profile is now live across Staff, Timetable, and Academics.
            </p>
            <div className="pt-2 flex items-center justify-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push("/staff/directory")}
              >
                Return to Directory
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => router.push(`/staff/${formData.employeeId}`)}
              >
                View Staff Profile
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
