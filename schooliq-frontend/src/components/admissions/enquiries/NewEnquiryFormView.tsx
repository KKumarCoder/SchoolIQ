"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";
import { COUNSELLORS } from "@/data/admissions/mockData";
import { Enquiry, EnquirySource } from "@/types/admissions";
import { saveTenantEnquiry } from "@/services/tenantDataStore";

export const NewEnquiryFormView: React.FC = () => {
  const router = useRouter();
  const toast = useToast();

  const [form, setForm] = useState({
    studentName: "",
    dateOfBirth: "",
    gender: "Male" as "Male" | "Female" | "Other",
    parentName: "",
    relationship: "Father" as "Father" | "Mother" | "Guardian",
    mobileNumber: "",
    email: "",
    interestedClass: "Class 1",
    previousSchool: "",
    source: "Campus Walk-in" as EnquirySource,
    address: "",
    city: "New Delhi",
    assignedCounsellor: COUNSELLORS[0],
    notes: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.studentName.trim()) errs.studentName = "Student full name is required";
    if (!form.parentName.trim()) errs.parentName = "Parent or guardian name is required";
    if (!form.mobileNumber.trim()) {
      errs.mobileNumber = "Primary mobile number is required";
    } else if (!/^[0-9+ -]{10,14}$/.test(form.mobileNumber.trim())) {
      errs.mobileNumber = "Please enter a valid 10-digit mobile number";
    }
    if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      errs.email = "Please enter a valid email address";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("Form Validation Error", "Please fill in all mandatory fields before submitting.");
      return;
    }

    const newEnquiry: Enquiry = {
      id: `enq-${Date.now()}`,
      enquiryNumber: `ENQ-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      studentName: form.studentName.trim(),
      dateOfBirth: form.dateOfBirth || "2018-05-10",
      gender: form.gender,
      parentName: form.parentName.trim(),
      relationship: form.relationship,
      mobileNumber: form.mobileNumber.trim(),
      email: form.email.trim(),
      interestedClass: form.interestedClass,
      previousSchool: form.previousSchool,
      source: form.source,
      status: "new",
      priority: "High",
      assignedCounsellor: form.assignedCounsellor || "Pooja Malhotra",
      notes: form.notes,
      nextFollowUpDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      createdAt: new Date().toISOString(),
      city: form.city,
      address: form.address,
    };

    saveTenantEnquiry(undefined, newEnquiry);

    toast.success(
      "Enquiry Successfully Created",
      `Prospective student ${form.studentName} has been enrolled into the admissions funnel.`
    );
    router.push("/admissions/enquiries");
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader
        title="Register New Enquiry"
        subtitle="Capture prospective student information, parent contact, and assign a dedicated counsellor"
        breadcrumbs={[
          { label: "Admissions CRM", href: "/admissions/overview" },
          { label: "Enquiries", href: "/admissions/enquiries" },
          { label: "New Enquiry" },
        ]}
        actions={
          <Link href="/admissions/enquiries">
            <Button
              variant="outline"
              size="sm"
              icon={<ArrowLeft className="h-4 w-4" />}
            >
              Back to Enquiries
            </Button>
          </Link>
        }
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Student Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-bold text-slate-900">
              1. Student Details
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Input
              label="Student Full Name *"
              placeholder="e.g. Reyansh Gupta"
              value={form.studentName}
              onChange={(e) => setForm({ ...form, studentName: e.target.value })}
              error={errors.studentName}
            />

            <Input
              label="Date of Birth"
              type="date"
              value={form.dateOfBirth}
              onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
            />

            <Select
              label="Gender"
              value={form.gender}
              onChange={(e) =>
                setForm({ ...form, gender: e.target.value as "Male" | "Female" | "Other" })
              }
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </Select>

            <Select
              label="Interested Class *"
              value={form.interestedClass}
              onChange={(e) => setForm({ ...form, interestedClass: e.target.value })}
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

            <div className="sm:col-span-2">
              <Input
                label="Previous School Attended"
                placeholder="e.g. First Steps Montessori School"
                value={form.previousSchool}
                onChange={(e) => setForm({ ...form, previousSchool: e.target.value })}
              />
            </div>
          </CardContent>
        </Card>

        {/* Parent / Guardian Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-bold text-slate-900">
              2. Parent & Contact Details
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Input
              label="Parent / Guardian Name *"
              placeholder="e.g. Pooja Gupta"
              value={form.parentName}
              onChange={(e) => setForm({ ...form, parentName: e.target.value })}
              error={errors.parentName}
            />

            <Select
              label="Relationship"
              value={form.relationship}
              onChange={(e) =>
                setForm({
                  ...form,
                  relationship: e.target.value as "Father" | "Mother" | "Guardian",
                })
              }
            >
              <option value="Father">Father</option>
              <option value="Mother">Mother</option>
              <option value="Guardian">Guardian</option>
            </Select>

            <Input
              label="Primary Contact Number *"
              placeholder="e.g. +91 97110 88221"
              value={form.mobileNumber}
              onChange={(e) => setForm({ ...form, mobileNumber: e.target.value })}
              error={errors.mobileNumber}
            />

            <Input
              label="Email Address"
              type="email"
              placeholder="e.g. pooja.g@innovate.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              error={errors.email}
            />

            <Input
              label="City"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
            />

            <div className="sm:col-span-3">
              <Input
                label="Residential Address"
                placeholder="e.g. C-12, Green Park Extension, New Delhi"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>
          </CardContent>
        </Card>

        {/* Lead Source & Assignment */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-bold text-slate-900">
              3. CRM Intake & Counsellor Assignment
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Enquiry Source"
              value={form.source}
              onChange={(e) =>
                setForm({ ...form, source: e.target.value as EnquirySource })
              }
            >
              <option value="Website">Website Form</option>
              <option value="Campus Walk-in">Campus Walk-in</option>
              <option value="Parent Referral">Parent Referral</option>
              <option value="Social Media">Social Media (Instagram/LinkedIn)</option>
              <option value="Google Ads">Google Ads</option>
              <option value="Education Fair">Education Fair</option>
              <option value="Phone Enquiry">Inbound Phone Enquiry</option>
            </Select>

            <Select
              label="Assign to Admissions Counsellor *"
              value={form.assignedCounsellor}
              onChange={(e) => setForm({ ...form, assignedCounsellor: e.target.value })}
            >
              {COUNSELLORS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Parent Requirements / Initial Notes
              </label>
              <textarea
                rows={3}
                placeholder="Key queries, sibling concessions, bus route availability, special sports/academic requirements..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#00BFA6] focus:outline-hidden"
              />
            </div>
          </CardContent>
        </Card>

        {/* Form Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Link href="/admissions/enquiries">
            <Button variant="outline" type="button">
              Discard
            </Button>
          </Link>
          <Button variant="teal" type="submit" size="md">
            Save & Intake Enquiry
          </Button>
        </div>
      </form>
    </div>
  );
};
