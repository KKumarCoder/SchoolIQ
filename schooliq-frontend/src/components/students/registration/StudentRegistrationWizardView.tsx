"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  User,
  Users,
  GraduationCap,
  MapPin,
  FileText,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  ShieldCheck,
  UploadCloud,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { StudentsNav } from "../StudentsNav";

interface RegistrationState {
  // Step 1: Personal
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: "Male" | "Female" | "Other";
  bloodGroup: string;
  socialCategory: string;
  motherTongue: string;
  aadhaarNumber: string;
  medicalAllergies: string;

  // Step 2: Guardians
  fatherName: string;
  fatherMobile: string;
  fatherEmail: string;
  fatherOccupation: string;
  motherName: string;
  motherMobile: string;
  motherEmail: string;
  motherOccupation: string;
  emergencyContactName: string;
  emergencyContactNumber: string;

  // Step 3: Academic
  class: string;
  section: string;
  rollNumber: string;
  session: string;
  house: string;
  admissionDate: string;
  admissionNumber: string;

  // Step 4: Address
  residentialAddress: string;
  permanentAddress: string;
  city: string;
  state: string;
  pincode: string;
  country: string;

  // Step 5: Documents
  documentsUploaded: {
    birthCertificate: boolean;
    aadhaarCard: boolean;
    previousSchoolTC: boolean;
    studentPhoto: boolean;
  };
}

const getInitialFormData = (prefillId: string | null): RegistrationState => {
  const isPrefilled = !!prefillId;
  return {
    firstName: isPrefilled ? "Aarav" : "",
    lastName: isPrefilled ? "Sharma" : "",
    dateOfBirth: "2016-05-15",
    gender: "Male",
    bloodGroup: "B+",
    socialCategory: "General",
    motherTongue: "English",
    aadhaarNumber: "",
    medicalAllergies: "None reported",

    fatherName: isPrefilled ? "Rajesh Sharma" : "",
    fatherMobile: isPrefilled ? "+91 98111 22334" : "",
    fatherEmail: isPrefilled ? "rajesh.sharma@gmail.com" : "",
    fatherOccupation: "Executive",
    motherName: "",
    motherMobile: "",
    motherEmail: "",
    motherOccupation: "",
    emergencyContactName: "",
    emergencyContactNumber: "",

    class: isPrefilled ? "Class 1" : "Class 4",
    section: "A",
    rollNumber: isPrefilled ? "08" : "15",
    session: "2026-2027",
    house: "Agni (Red House)",
    admissionDate: "2026-04-01",
    admissionNumber: "ADM-2026-0048",

    residentialAddress: isPrefilled ? "B-42, Gulmohar Park" : "",
    permanentAddress: isPrefilled ? "B-42, Gulmohar Park" : "",
    city: "New Delhi",
    state: "Delhi",
    pincode: "110001",
    country: "India",

    documentsUploaded: {
      birthCertificate: true,
      aadhaarCard: true,
      previousSchoolTC: false,
      studentPhoto: true,
    },
  };
};

export const StudentRegistrationWizardView: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefillAdmissionId = searchParams.get("admissionId");

  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Form State
  const [formData, setFormData] = useState<RegistrationState>(() =>
    getInitialFormData(prefillAdmissionId)
  );

  const updateField = (key: keyof RegistrationState, value: unknown) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const steps = [
    { number: 1, title: "Personal Details", icon: User },
    { number: 2, title: "Guardians & Contacts", icon: Users },
    { number: 3, title: "Academic Placement", icon: GraduationCap },
    { number: 4, title: "Address & Residence", icon: MapPin },
    { number: 5, title: "Document Uploads", icon: FileText },
    { number: 6, title: "Review & Issue ID", icon: CheckCircle2 },
  ];

  const handleNext = () => {
    if (currentStep < 6) setCurrentStep((prev) => prev + 1);
  };

  const handlePrev = () => {
    if (currentStep > 1) setCurrentStep((prev) => prev - 1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);
    setTimeout(() => {
      router.push("/academics/students");
    }, 2000);
  };

  if (isSubmitted) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center space-y-6">
        <div className="h-20 w-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
          <CheckCircle2 className="h-10 w-10" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-slate-900">
            Student Registered Successfully!
          </h2>
          <p className="text-sm text-slate-600">
            Permanent Identity Record created with Admission Number:{" "}
            <span className="font-mono font-bold text-[#2563EB]">
              {formData.admissionNumber}
            </span>
          </p>
          <p className="text-xs text-slate-400">
            Redirecting to Student Directory...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Page Header */}
      <PageHeader
        title="Student Registration Wizard"
        subtitle="Enroll a new student or onboard an approved candidate from the Admissions CRM."
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Academics", href: "/academics" },
          { label: "Students", href: "/academics/students" },
          { label: "New Registration" },
        ]}
      />

      {/* Subnav */}
      <StudentsNav />

      {prefillAdmissionId && (
        <div className="p-3.5 bg-teal-50 border border-teal-200 rounded-xl flex items-center gap-3 text-xs text-teal-800">
          <Sparkles className="h-4 w-4 text-teal-600 shrink-0" />
          <span>
            Prefilled with validated data from Admissions CRM (Application #
            {prefillAdmissionId}). Permanent admission number is assigned.
          </span>
        </div>
      )}

      {/* Step Indicator Progress Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {steps.map((s) => {
          const Icon = s.icon;
          const isDone = currentStep > s.number;
          const isCurrent = currentStep === s.number;

          return (
            <button
              key={s.number}
              type="button"
              onClick={() => setCurrentStep(s.number)}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                isCurrent
                  ? "border-[#2563EB] bg-blue-50/70 shadow-xs"
                  : isDone
                  ? "border-emerald-200 bg-emerald-50/50 text-emerald-800"
                  : "border-slate-200 bg-white text-slate-400 opacity-60"
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span
                  className={`h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                    isCurrent
                      ? "bg-[#2563EB] text-white"
                      : isDone
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {s.number}
                </span>
                <Icon
                  className={`h-3.5 w-3.5 ${
                    isCurrent
                      ? "text-[#2563EB]"
                      : isDone
                      ? "text-emerald-600"
                      : "text-slate-400"
                  }`}
                />
              </div>
              <span
                className={`text-xs font-semibold block truncate ${
                  isCurrent
                    ? "text-[#2563EB]"
                    : isDone
                    ? "text-emerald-900"
                    : "text-slate-600"
                }`}
              >
                {s.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Step Form Body */}
      <Card className="p-6 bg-white border border-slate-200/80 shadow-xs">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* STEP 1: Personal Details */}
          {currentStep === 1 && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-base font-bold text-slate-900">
                  Step 1: Student Demographics & Personal Details
                </h3>
                <p className="text-xs text-slate-500">
                  Enter student&apos;s legal name, birth records, and identity information.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="First Name"
                  required
                  placeholder="e.g. Vihaan"
                  value={formData.firstName}
                  onChange={(e) => updateField("firstName", e.target.value)}
                />
                <Input
                  label="Last Name"
                  required
                  placeholder="e.g. Patel"
                  value={formData.lastName}
                  onChange={(e) => updateField("lastName", e.target.value)}
                />
                <Input
                  label="Date of Birth"
                  type="date"
                  required
                  value={formData.dateOfBirth}
                  onChange={(e) => updateField("dateOfBirth", e.target.value)}
                />
                <Select
                  label="Gender"
                  value={formData.gender}
                  onChange={(e) => updateField("gender", e.target.value)}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </Select>
                <Select
                  label="Blood Group"
                  value={formData.bloodGroup}
                  onChange={(e) => updateField("bloodGroup", e.target.value)}
                >
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                </Select>
                <Select
                  label="Social Category"
                  value={formData.socialCategory}
                  onChange={(e) => updateField("socialCategory", e.target.value)}
                >
                  <option value="General">General</option>
                  <option value="OBC">OBC</option>
                  <option value="SC">SC</option>
                  <option value="ST">ST</option>
                  <option value="EWS">EWS</option>
                </Select>
                <Input
                  label="Aadhaar Number (12 digits)"
                  placeholder="xxxx-xxxx-xxxx"
                  value={formData.aadhaarNumber}
                  onChange={(e) => updateField("aadhaarNumber", e.target.value)}
                />
                <Input
                  label="Mother Tongue"
                  placeholder="e.g. Hindi, English"
                  value={formData.motherTongue}
                  onChange={(e) => updateField("motherTongue", e.target.value)}
                />
              </div>

              <Input
                label="Medical Allergies & Conditions"
                placeholder="List any medication, dietary, or peanut allergies..."
                value={formData.medicalAllergies}
                onChange={(e) => updateField("medicalAllergies", e.target.value)}
              />
            </div>
          )}

          {/* STEP 2: Guardians */}
          {currentStep === 2 && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-base font-bold text-slate-900">
                  Step 2: Parents & Primary Guardians
                </h3>
                <p className="text-xs text-slate-500">
                  Emergency contacts and authorized communication channels.
                </p>
              </div>

              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                  Father / Primary Guardian
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Father's Full Name"
                    required
                    placeholder="e.g. Jignesh Patel"
                    value={formData.fatherName}
                    onChange={(e) => updateField("fatherName", e.target.value)}
                  />
                  <Input
                    label="Mobile Number"
                    required
                    placeholder="+91 98200 xxxxx"
                    value={formData.fatherMobile}
                    onChange={(e) => updateField("fatherMobile", e.target.value)}
                  />
                  <Input
                    label="Email Address"
                    type="email"
                    placeholder="guardian@example.com"
                    value={formData.fatherEmail}
                    onChange={(e) => updateField("fatherEmail", e.target.value)}
                  />
                  <Input
                    label="Occupation / Designation"
                    placeholder="e.g. Software Engineer"
                    value={formData.fatherOccupation}
                    onChange={(e) => updateField("fatherOccupation", e.target.value)}
                  />
                </div>

                <h4 className="text-xs font-bold uppercase tracking-wider text-[#00BFA6] pt-3">
                  Mother&apos;s Information
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Mother's Full Name"
                    placeholder="e.g. Bhavna Patel"
                    value={formData.motherName}
                    onChange={(e) => updateField("motherName", e.target.value)}
                  />
                  <Input
                    label="Mother's Mobile"
                    placeholder="+91 98200 xxxxx"
                    value={formData.motherMobile}
                    onChange={(e) => updateField("motherMobile", e.target.value)}
                  />
                </div>

                <h4 className="text-xs font-bold uppercase tracking-wider text-rose-600 pt-3">
                  Emergency SOS Contact
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Emergency Contact Person"
                    placeholder="Name of relative/guardian"
                    value={formData.emergencyContactName}
                    onChange={(e) => updateField("emergencyContactName", e.target.value)}
                  />
                  <Input
                    label="Emergency Phone Number"
                    placeholder="+91 xxxxx xxxxx"
                    value={formData.emergencyContactNumber}
                    onChange={(e) => updateField("emergencyContactNumber", e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Academic Placement */}
          {currentStep === 3 && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-base font-bold text-slate-900">
                  Step 3: Academic Class & Permanent Record
                </h3>
                <p className="text-xs text-slate-500">
                  Unique Admission Number is permanent and invariant across promotions.
                </p>
              </div>

              <div className="p-4 bg-blue-50/70 border border-blue-200/80 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold text-blue-900 uppercase tracking-wider">
                    Permanent System Admission Number
                  </span>
                  <div className="font-mono text-xl font-bold text-[#081B4B]">
                    {formData.admissionNumber}
                  </div>
                  <p className="text-[11px] text-blue-700 mt-0.5">
                    This identifier remains permanent throughout the student&apos;s schooling.
                  </p>
                </div>
                <ShieldCheck className="h-8 w-8 text-blue-600 shrink-0" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Select
                  label="Allocated Class"
                  value={formData.class}
                  onChange={(e) => updateField("class", e.target.value)}
                >
                  <option value="Class 1">Class 1</option>
                  <option value="Class 2">Class 2</option>
                  <option value="Class 3">Class 3</option>
                  <option value="Class 4">Class 4</option>
                  <option value="Class 5">Class 5</option>
                  <option value="Class 6">Class 6</option>
                  <option value="Class 7">Class 7</option>
                  <option value="Class 8">Class 8</option>
                  <option value="Class 9">Class 9</option>
                  <option value="Class 10">Class 10</option>
                  <option value="Class 11">Class 11</option>
                  <option value="Class 12">Class 12</option>
                </Select>

                <Select
                  label="Section"
                  value={formData.section}
                  onChange={(e) => updateField("section", e.target.value)}
                >
                  <option value="A">Section A</option>
                  <option value="B">Section B</option>
                  <option value="C">Section C</option>
                </Select>

                <Input
                  label="Roll Number"
                  value={formData.rollNumber}
                  onChange={(e) => updateField("rollNumber", e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Select
                  label="Academic Session"
                  value={formData.session}
                  onChange={(e) => updateField("session", e.target.value)}
                >
                  <option value="2026-2027">2026-2027 (Current)</option>
                  <option value="2027-2028">2027-2028</option>
                </Select>

                <Select
                  label="School House"
                  value={formData.house}
                  onChange={(e) => updateField("house", e.target.value)}
                >
                  <option value="Agni (Red House)">Agni (Red House)</option>
                  <option value="Vayu (Blue House)">Vayu (Blue House)</option>
                  <option value="Prithvi (Green House)">Prithvi (Green House)</option>
                  <option value="Jal (Yellow House)">Jal (Yellow House)</option>
                </Select>

                <Input
                  label="Admission Date"
                  type="date"
                  value={formData.admissionDate}
                  onChange={(e) => updateField("admissionDate", e.target.value)}
                />
              </div>
            </div>
          )}

          {/* STEP 4: Address */}
          {currentStep === 4 && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-base font-bold text-slate-900">
                  Step 4: Residential & Permanent Address
                </h3>
                <p className="text-xs text-slate-500">
                  Used for bus route allocation, school correspondence, and legal filings.
                </p>
              </div>

              <div className="space-y-4">
                <Input
                  label="Current Residential Address"
                  required
                  placeholder="Flat/House No., Street, Landmark"
                  value={formData.residentialAddress}
                  onChange={(e) => updateField("residentialAddress", e.target.value)}
                />

                <Input
                  label="Permanent Address"
                  placeholder="Permanent village / hometown address"
                  value={formData.permanentAddress}
                  onChange={(e) => updateField("permanentAddress", e.target.value)}
                />

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <Input
                    label="City"
                    value={formData.city}
                    onChange={(e) => updateField("city", e.target.value)}
                  />
                  <Input
                    label="State"
                    value={formData.state}
                    onChange={(e) => updateField("state", e.target.value)}
                  />
                  <Input
                    label="PIN Code"
                    value={formData.pincode}
                    onChange={(e) => updateField("pincode", e.target.value)}
                  />
                  <Input
                    label="Country"
                    value={formData.country}
                    onChange={(e) => updateField("country", e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: Document Uploads */}
          {currentStep === 5 && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-base font-bold text-slate-900">
                  Step 5: Mandatory Student Documents
                </h3>
                <p className="text-xs text-slate-500">
                  Upload verification documents (PDF, JPG or PNG up to 10MB each).
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    key: "birthCertificate",
                    label: "Birth Certificate",
                    required: true,
                  },
                  {
                    key: "aadhaarCard",
                    label: "Student Aadhaar Card",
                    required: true,
                  },
                  {
                    key: "studentPhoto",
                    label: "Passport Size Photograph",
                    required: true,
                  },
                  {
                    key: "previousSchoolTC",
                    label: "Transfer Certificate (TC) / Marksheet",
                    required: false,
                  },
                ].map((doc) => {
                  const isUploaded =
                    formData.documentsUploaded[
                      doc.key as keyof typeof formData.documentsUploaded
                    ];

                  return (
                    <div
                      key={doc.key}
                      className={`p-4 rounded-xl border flex flex-col justify-between transition-all ${
                        isUploaded
                          ? "border-emerald-300 bg-emerald-50/40"
                          : "border-dashed border-slate-300 bg-slate-50/50"
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="font-semibold text-xs text-slate-900 block">
                            {doc.label}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            {doc.required ? "Mandatory" : "Optional for Class 1"}
                          </span>
                        </div>
                        {isUploaded ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                            <CheckCircle2 className="h-3 w-3" /> Attached
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-400">
                            Pending
                          </span>
                        )}
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between">
                        <span className="text-[11px] text-slate-500">
                          {isUploaded ? "document_verified.pdf" : "No file selected"}
                        </span>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="text-xs h-7"
                          leftIcon={<UploadCloud className="h-3.5 w-3.5" />}
                          onClick={() => {
                            setFormData((prev) => ({
                              ...prev,
                              documentsUploaded: {
                                ...prev.documentsUploaded,
                                [doc.key]: !isUploaded,
                              },
                            }));
                          }}
                        >
                          {isUploaded ? "Replace" : "Upload"}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 6: Review & Confirmation */}
          {currentStep === 6 && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-base font-bold text-slate-900">
                  Step 6: Review & Final SIS Record Generation
                </h3>
                <p className="text-xs text-slate-500">
                  Verify the information before enrolling student into the SIS directory.
                </p>
              </div>

              {/* Student Identity Badge Preview */}
              <div className="p-5 rounded-2xl bg-gradient-to-r from-[#081B4B] to-[#0E357E] text-white flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center font-bold text-2xl text-teal-300">
                    {formData.firstName?.[0] || "S"}
                    {formData.lastName?.[0] || "T"}
                  </div>
                  <div>
                    <h4 className="text-lg font-bold">
                      {formData.firstName || "New"}{" "}
                      {formData.lastName || "Student"}
                    </h4>
                    <p className="text-xs text-slate-200">
                      Class: {formData.class} - {formData.section} | Roll #
                      {formData.rollNumber}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="px-2 py-0.5 rounded-md bg-teal-400/20 text-teal-200 text-[11px] font-mono border border-teal-400/30">
                        {formData.admissionNumber}
                      </span>
                      <span className="text-[11px] text-slate-300">
                        Session: {formData.session}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-right text-xs text-slate-300">
                  <p>House: {formData.house}</p>
                  <p>Admitted: {formData.admissionDate}</p>
                </div>
              </div>

              {/* Summary Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 bg-slate-50 rounded-xl space-y-1.5 border border-slate-200/80">
                  <span className="font-bold text-slate-700 block mb-2">
                    Guardian Contacts
                  </span>
                  <p>
                    <span className="text-slate-500">Primary:</span>{" "}
                    {formData.fatherName || "Not provided"} ({formData.fatherMobile})
                  </p>
                  <p>
                    <span className="text-slate-500">Email:</span>{" "}
                    {formData.fatherEmail || "N/A"}
                  </p>
                  <p>
                    <span className="text-slate-500">Occupation:</span>{" "}
                    {formData.fatherOccupation}
                  </p>
                </div>

                <div className="p-4 bg-slate-50 rounded-xl space-y-1.5 border border-slate-200/80">
                  <span className="font-bold text-slate-700 block mb-2">
                    Address & Demographics
                  </span>
                  <p>
                    <span className="text-slate-500">DOB:</span>{" "}
                    {formData.dateOfBirth} ({formData.gender})
                  </p>
                  <p>
                    <span className="text-slate-500">Blood Group:</span>{" "}
                    {formData.bloodGroup} | {formData.socialCategory}
                  </p>
                  <p className="truncate">
                    <span className="text-slate-500">Residence:</span>{" "}
                    {formData.residentialAddress || "New Delhi"}, {formData.city}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons Footer */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            {currentStep > 1 ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handlePrev}
                leftIcon={<ArrowLeft className="h-4 w-4" />}
              >
                Previous Step
              </Button>
            ) : (
              <Button href="/academics/students" variant="ghost" size="sm">
                Cancel
              </Button>
            )}

            {currentStep < 6 ? (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={handleNext}
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                Save & Continue
              </Button>
            ) : (
              <Button
                type="submit"
                variant="secondary"
                size="sm"
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                leftIcon={<CheckCircle2 className="h-4 w-4" />}
              >
                Confirm & Enroll to SIS
              </Button>
            )}
          </div>
        </form>
      </Card>
    </div>
  );
};
