"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  User,
  Users,
  GraduationCap,
  UploadCloud,
  FileCheck2,
  Sparkles,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { FileUpload } from "@/components/ui/FileUpload";
import { useToast } from "@/components/ui/Toast";
import { MOCK_ENQUIRIES } from "@/data/admissions/mockData";

export const NewApplicationWizardView: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const toast = useToast();

  const prefillEnquiryId = searchParams.get("enquiryId");
  const prefillEnquiry = MOCK_ENQUIRIES.find((e) => e.id === prefillEnquiryId);

  const [currentStep, setCurrentStep] = useState(1);

  // Form State
  const [formData, setFormData] = useState({
    // Step 1: Student Details
    studentName: prefillEnquiry?.studentName || "",
    dateOfBirth: prefillEnquiry?.dateOfBirth || "2018-05-14",
    gender: (prefillEnquiry?.gender as "Male" | "Female" | "Other") || "Male",
    bloodGroup: "B+",
    category: "General" as "General" | "OBC" | "SC" | "ST" | "EWS",
    appliedClass: prefillEnquiry?.interestedClass || "Class 1",
    academicYear: "2026-2027",

    // Step 2: Parent Information
    fatherName: prefillEnquiry?.parentName || "",
    fatherOccupation: "Director, Enterprise Solutions",
    motherName: "Sita Sharma",
    motherOccupation: "Architect",
    guardianMobile: prefillEnquiry?.mobileNumber || "+91 98112 43210",
    email: prefillEnquiry?.email || "parent@example.com",
    residentialAddress: prefillEnquiry?.address || "B-42, Sector 14",
    city: prefillEnquiry?.city || "New Delhi",
    pincode: "110025",

    // Step 3: Academic Background
    previousSchool: prefillEnquiry?.previousSchool || "St. Xavier's Junior School",
    previousClass: "UKG",
    lastPercentage: "92.5%",

    // Step 4: Documents Attached
    birthCertAttached: true,
    transferCertAttached: false,
    studentPhotoAttached: true,
    parentIdAttached: true,
  });

  const [stepErrors, setStepErrors] = useState<Record<string, string>>({});

  const validateStep = (step: number) => {
    const errors: Record<string, string> = {};

    if (step === 1) {
      if (!formData.studentName.trim()) errors.studentName = "Student name is required";
      if (!formData.dateOfBirth) errors.dateOfBirth = "Date of birth is required";
    } else if (step === 2) {
      if (!formData.fatherName.trim() && !formData.motherName.trim()) {
        errors.fatherName = "At least one parent name is required";
      }
      if (!formData.guardianMobile.trim()) {
        errors.guardianMobile = "Primary contact number is required";
      }
      if (!formData.email.trim()) {
        errors.email = "Parent email address is required";
      }
    }

    setStepErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = () => {
    if (!validateStep(currentStep)) {
      toast.error("Required Fields Missing", "Please complete all mandatory fields.");
      return;
    }
    setCurrentStep((prev) => Math.min(prev + 1, 5));
  };

  const handlePrevious = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmitApplication = () => {
    const newAppNumber = `APP-2026-${Math.floor(100 + Math.random() * 900)}`;
    toast.success(
      "Application Successfully Submitted",
      `Application ${newAppNumber} for ${formData.studentName} has been submitted for Registrar review.`
    );
    router.push("/admissions/applications");
  };

  const steps = [
    { number: 1, label: "Student Details", icon: User },
    { number: 2, label: "Parent & Contact", icon: Users },
    { number: 3, label: "Academic History", icon: GraduationCap },
    { number: 4, label: "Documents", icon: UploadCloud },
    { number: 5, label: "Review & Submit", icon: FileCheck2 },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Page Header */}
      <PageHeader
        title="New Student Admission Application"
        subtitle="Multi-step comprehensive admission registration form for Session 2026-2027"
        breadcrumbs={[
          { label: "Admissions CRM", href: "/admissions/overview" },
          { label: "Applications", href: "/admissions/applications" },
          { label: "New Application" },
        ]}
        actions={
          <Link href="/admissions/applications">
            <Button
              variant="outline"
              size="sm"
              icon={<ArrowLeft className="h-4 w-4" />}
            >
              Exit Form
            </Button>
          </Link>
        }
      />

      {/* Step Progress Indicator Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="flex items-center justify-between">
          {steps.map((s, idx) => {
            const Icon = s.icon;
            const isCompleted = currentStep > s.number;
            const isCurrent = currentStep === s.number;

            return (
              <React.Fragment key={s.number}>
                <div className="flex flex-col items-center">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl font-bold text-xs transition-all ${
                      isCompleted
                        ? "bg-[#00BFA6] text-slate-950"
                        : isCurrent
                        ? "bg-[#081B4B] text-white ring-4 ring-blue-100 shadow-md"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {isCompleted ? <Check className="h-5 w-5 stroke-[2.5]" /> : <Icon className="h-4 w-4" />}
                  </div>
                  <span
                    className={`mt-1.5 text-[11px] font-bold hidden sm:block ${
                      isCurrent ? "text-slate-900" : "text-slate-400"
                    }`}
                  >
                    {s.label}
                  </span>
                </div>
                {idx < steps.length - 1 && (
                  <div
                    className={`flex-1 h-0.5 mx-2 rounded-full transition-colors ${
                      currentStep > idx + 1 ? "bg-[#00BFA6]" : "bg-slate-200"
                    }`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Step 1: Student Information */}
      {currentStep === 1 && (
        <Card className="animate-in fade-in duration-150">
          <CardHeader>
            <CardTitle className="text-sm font-bold text-slate-900">
              Step 1: Student Demographic Information
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Input
              label="Student Full Name *"
              value={formData.studentName}
              onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
              error={stepErrors.studentName}
            />

            <Input
              label="Date of Birth *"
              type="date"
              value={formData.dateOfBirth}
              onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
              error={stepErrors.dateOfBirth}
            />

            <Select
              label="Gender"
              value={formData.gender}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  gender: e.target.value as "Male" | "Female" | "Other",
                })
              }
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </Select>

            <Select
              label="Blood Group"
              value={formData.bloodGroup}
              onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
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
              value={formData.category}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  category: e.target.value as "General" | "OBC" | "SC" | "ST" | "EWS",
                })
              }
            >
              <option value="General">General</option>
              <option value="OBC">OBC</option>
              <option value="SC">SC</option>
              <option value="ST">ST</option>
              <option value="EWS">EWS</option>
            </Select>

            <Select
              label="Applying for Class *"
              value={formData.appliedClass}
              onChange={(e) => setFormData({ ...formData, appliedClass: e.target.value })}
            >
              <option value="Nursery">Nursery</option>
              <option value="KG">KG</option>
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
            </Select>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Parent / Guardian Information */}
      {currentStep === 2 && (
        <Card className="animate-in fade-in duration-150">
          <CardHeader>
            <CardTitle className="text-sm font-bold text-slate-900">
              Step 2: Family & Residence Information
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Input
              label="Father's Full Name *"
              value={formData.fatherName}
              onChange={(e) => setFormData({ ...formData, fatherName: e.target.value })}
              error={stepErrors.fatherName}
            />

            <Input
              label="Father's Profession"
              value={formData.fatherOccupation}
              onChange={(e) => setFormData({ ...formData, fatherOccupation: e.target.value })}
            />

            <Input
              label="Mother's Full Name *"
              value={formData.motherName}
              onChange={(e) => setFormData({ ...formData, motherName: e.target.value })}
            />

            <Input
              label="Mother's Profession"
              value={formData.motherOccupation}
              onChange={(e) => setFormData({ ...formData, motherOccupation: e.target.value })}
            />

            <Input
              label="Primary Mobile Number *"
              value={formData.guardianMobile}
              onChange={(e) => setFormData({ ...formData, guardianMobile: e.target.value })}
              error={stepErrors.guardianMobile}
            />

            <Input
              label="Parent Email Address *"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              error={stepErrors.email}
            />

            <div className="sm:col-span-2">
              <Input
                label="Current Residential Address *"
                value={formData.residentialAddress}
                onChange={(e) => setFormData({ ...formData, residentialAddress: e.target.value })}
              />
            </div>

            <Input
              label="City"
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
            />

            <Input
              label="Pincode"
              value={formData.pincode}
              onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
            />
          </CardContent>
        </Card>
      )}

      {/* Step 3: Academic Background */}
      {currentStep === 3 && (
        <Card className="animate-in fade-in duration-150">
          <CardHeader>
            <CardTitle className="text-sm font-bold text-slate-900">
              Step 3: Previous Academic History
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <Input
                label="Previous School Name"
                placeholder="e.g. Modern Public School, Barakhamba"
                value={formData.previousSchool}
                onChange={(e) => setFormData({ ...formData, previousSchool: e.target.value })}
              />
            </div>

            <Input
              label="Last Class Passed"
              placeholder="e.g. Class 7"
              value={formData.previousClass}
              onChange={(e) => setFormData({ ...formData, previousClass: e.target.value })}
            />

            <Input
              label="Marks / Grade Obtained (%)"
              placeholder="e.g. 91.4% or A1"
              value={formData.lastPercentage}
              onChange={(e) => setFormData({ ...formData, lastPercentage: e.target.value })}
            />
          </CardContent>
        </Card>
      )}

      {/* Step 4: Documents Upload */}
      {currentStep === 4 && (
        <Card className="animate-in fade-in duration-150">
          <CardHeader>
            <CardTitle className="text-sm font-bold text-slate-900">
              Step 4: Mandatory Document Uploads
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FileUpload
              label="1. Municipal Birth Certificate (PDF/Image) *"
              accept=".pdf,.jpg,.png"
              helperText="Upload official municipal certificate showing student DOB"
            />

            <FileUpload
              label="2. Student Passport Photograph *"
              accept=".jpg,.jpeg,.png"
              helperText="Recent color photograph with light background"
            />

            <FileUpload
              label="3. Previous School Transfer Certificate / Report Card"
              accept=".pdf"
              helperText="Required for Class 1 and above admissions"
            />

            <FileUpload
              label="4. Parent Identity & Address Proof (Aadhaar / Passport)"
              accept=".pdf,.jpg"
              helperText="Government issued photo identification"
            />
          </CardContent>
        </Card>
      )}

      {/* Step 5: Review & Final Submission */}
      {currentStep === 5 && (
        <Card className="animate-in fade-in duration-150">
          <CardHeader>
            <CardTitle className="text-sm font-bold text-slate-900">
              Step 5: Review Complete Application Before Submission
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 divide-y divide-slate-100 text-xs">
              <div className="pb-3 flex justify-between">
                <span className="text-slate-400">Student Name:</span>
                <span className="font-bold text-slate-900">{formData.studentName}</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-400">Class & Session:</span>
                <span className="font-bold text-slate-900">
                  {formData.appliedClass} ({formData.academicYear})
                </span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-400">DOB & Gender:</span>
                <span className="font-semibold text-slate-800">
                  {formData.dateOfBirth} • {formData.gender}
                </span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-400">Father & Mother:</span>
                <span className="font-semibold text-slate-800">
                  {formData.fatherName} & {formData.motherName}
                </span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-400">Contact Number:</span>
                <span className="font-mono font-semibold text-[#2563EB]">
                  {formData.guardianMobile}
                </span>
              </div>
              <div className="pt-2.5 flex justify-between">
                <span className="text-slate-400">Address:</span>
                <span className="font-semibold text-slate-800">
                  {formData.residentialAddress}, {formData.city} - {formData.pincode}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-teal-50/50 border border-teal-200/60 text-xs text-teal-900">
              <div className="flex items-center gap-2 font-bold mb-1">
                <Sparkles className="h-4 w-4 text-[#00BFA6]" />
                <span>Ready for Registrar Verification</span>
              </div>
              <p className="text-[11px] text-teal-800 leading-relaxed">
                Upon submitting, this record will transition into the Admissions Pipeline
                under &ldquo;Application Submitted&rdquo; and an automated confirmation
                SMS will be queued for the parent.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Bottom Navigation Buttons */}
      <div className="flex items-center justify-between pt-2">
        <Button
          variant="outline"
          onClick={handlePrevious}
          disabled={currentStep === 1}
          icon={<ArrowLeft className="h-4 w-4" />}
        >
          Previous
        </Button>

        {currentStep < 5 ? (
          <Button
            variant="teal"
            onClick={handleNext}
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            Continue to {steps[currentStep]?.label}
          </Button>
        ) : (
          <Button
            variant="teal"
            size="md"
            onClick={handleSubmitApplication}
            icon={<Check className="h-4 w-4" />}
          >
            Confirm & Submit Application
          </Button>
        )}
      </div>
    </div>
  );
};

