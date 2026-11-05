"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  FileCheck2,
  FileText,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { MOCK_APPLICATIONS } from "@/data/admissions/mockData";
import { ApplicationStatus } from "@/types/admissions";

export const ApplicationDetailsView: React.FC = () => {
  const params = useParams();
  const toast = useToast();

  const appId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const application =
    MOCK_APPLICATIONS.find((a) => a.id === appId) || MOCK_APPLICATIONS[0];

  const [currentStatus, setCurrentStatus] = useState<ApplicationStatus>(
    application.status
  );
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");

  const handleApprove = () => {
    setCurrentStatus("approved");
    toast.success(
      "Application Approved",
      `Offer letter for ${application.studentName} generated. Parent notified via email.`
    );
  };

  const handleConfirmRejection = () => {
    if (!rejectionReason.trim()) {
      toast.error("Reason Required", "Please specify a reason for application rejection.");
      return;
    }
    setCurrentStatus("rejected");
    toast.warning(
      "Application Marked as Rejected",
      `Notice recorded: ${rejectionReason}`
    );
    setShowRejectModal(false);
  };

  const stages: { stage: ApplicationStatus; label: string }[] = [
    { stage: "submitted", label: "Submitted" },
    { stage: "under_review", label: "Under Review" },
    { stage: "documents_pending", label: "Documents Verified" },
    { stage: "approved", label: "Approved" },
    { stage: "admitted", label: "Admitted" },
  ];

  const getStageIndex = (st: ApplicationStatus) => {
    if (st === "submitted") return 0;
    if (st === "under_review") return 1;
    if (st === "documents_pending") return 2;
    if (st === "approved") return 3;
    if (st === "admitted") return 4;
    return -1;
  };

  const activeStageIdx = getStageIndex(currentStatus);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title={
          <div className="flex items-center gap-3">
            <span>{application.studentName}</span>
            <span className="font-mono text-sm font-normal text-slate-400">
              ({application.applicationNumber})
            </span>
          </div>
        }
        subtitle={`Applied for ${application.appliedClass} (${application.academicYear}) • Submitted ${application.submissionDate}`}
        breadcrumbs={[
          { label: "Admissions CRM", href: "/admissions/overview" },
          { label: "Applications", href: "/admissions/applications" },
          { label: application.applicationNumber },
        ]}
        actions={
          <div className="flex items-center gap-2.5">
            <Link href="/admissions/applications">
              <Button
                variant="outline"
                size="sm"
                icon={<ArrowLeft className="h-4 w-4" />}
              >
                Back to List
              </Button>
            </Link>

            <Link href={`/admissions/document-verification?appId=${application.id}`}>
              <Button
                variant="outline"
                size="sm"
                icon={<FileCheck2 className="h-4 w-4" />}
              >
                Inspect Documents
              </Button>
            </Link>

            {currentStatus !== "approved" && currentStatus !== "admitted" && (
              <Button
                variant="teal"
                size="sm"
                icon={<CheckCircle2 className="h-4 w-4" />}
                onClick={handleApprove}
              >
                Approve Application
              </Button>
            )}

            {currentStatus !== "rejected" && (
              <Button
                variant="danger"
                size="sm"
                onClick={() => setShowRejectModal(true)}
              >
                Reject
              </Button>
            )}
          </div>
        }
      />

      {/* Application Lifecycle Progression Bar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
        <div className="flex items-center justify-between">
          {stages.map((s, idx) => {
            const isCompleted = activeStageIdx > idx;
            const isCurrent = activeStageIdx === idx;

            return (
              <React.Fragment key={s.stage}>
                <div className="flex flex-col items-center">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-xl text-xs font-bold transition-all ${
                      isCompleted
                        ? "bg-[#00BFA6] text-slate-950"
                        : isCurrent
                        ? "bg-[#081B4B] text-white ring-4 ring-blue-100 shadow-md"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {isCompleted ? "✓" : idx + 1}
                  </div>
                  <span
                    className={`mt-1.5 text-[11px] font-bold ${
                      isCurrent ? "text-slate-900" : "text-slate-400"
                    }`}
                  >
                    {s.label}
                  </span>
                </div>
                {idx < stages.length - 1 && (
                  <div
                    className={`flex-1 h-0.5 mx-2 rounded-full transition-colors ${
                      activeStageIdx > idx ? "bg-[#00BFA6]" : "bg-slate-200"
                    }`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Main Grid: Student Demographics & Documents Review */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Student & Family Information (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <Card>
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-sm font-bold text-slate-900">
                Student & Demographic Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="divide-y divide-slate-100 text-xs">
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-400">Full Name:</span>
                <span className="font-bold text-slate-900">{application.studentName}</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-400">Date of Birth & Gender:</span>
                <span className="font-semibold text-slate-800">
                  {application.dateOfBirth} ({application.gender})
                </span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-400">Blood Group & Category:</span>
                <span className="font-semibold text-slate-800">
                  {application.bloodGroup || "O+"} • {application.category}
                </span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-400">Applied Class:</span>
                <span className="font-bold text-[#081B4B]">
                  {application.appliedClass} ({application.academicYear})
                </span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-400">Previous School Attended:</span>
                <span className="font-semibold text-slate-800">
                  {application.previousSchool || "Not specified"} (
                  {application.lastPercentage || "N/A"})
                </span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-400">Father Details:</span>
                <span className="font-semibold text-slate-800">
                  {application.fatherName} ({application.fatherOccupation || "Professional"})
                </span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-400">Mother Details:</span>
                <span className="font-semibold text-slate-800">
                  {application.motherName} ({application.motherOccupation || "Homemaker"})
                </span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-400">Contact Number:</span>
                <span className="font-mono font-bold text-[#2563EB]">
                  {application.guardianMobile}
                </span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-400">Parent Email:</span>
                <span className="font-medium text-slate-800">{application.email}</span>
              </div>
              <div className="pt-2.5 flex justify-between">
                <span className="text-slate-400">Address:</span>
                <span className="font-medium text-slate-800 text-right truncate max-w-xs">
                  {application.residentialAddress}, {application.city} - {application.pincode}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Uploaded Documents Checklist (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <Card>
            <CardHeader className="pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-bold text-slate-900">
                Uploaded Documents
              </CardTitle>
              <span className="text-xs text-slate-400 font-semibold">
                {application.documents.length} Files
              </span>
            </CardHeader>
            <CardContent className="space-y-2.5 pt-3">
              {application.documents.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">
                  No documents attached to this application record yet.
                </p>
              ) : (
                application.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-3 rounded-2xl border border-slate-100 bg-white shadow-2xs hover:border-slate-200 transition-all flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className="h-4 w-4 text-[#2563EB] shrink-0" />
                      <div className="truncate">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {doc.label}
                        </p>
                        <p className="text-[10px] text-slate-400 truncate">
                          {doc.fileName || "File uploaded"} • {doc.fileSize || "1.2 MB"}
                        </p>
                      </div>
                    </div>

                    <StatusBadge
                      variant={
                        doc.status === "verified"
                          ? "success"
                          : doc.status === "rejected"
                          ? "danger"
                          : "warning"
                      }
                      size="sm"
                    >
                      {doc.status}
                    </StatusBadge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Review Decision Notes */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold text-slate-900">
                Reviewer Remarks
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100 leading-relaxed">
                {application.reviewNotes ||
                  "Application in formal verification queue. Baseline interaction pending."}
              </p>
              <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                <span>Assigned: {application.assignedReviewer}</span>
                <span>Submitted: {application.submissionDate}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Reject Reason Modal */}
      <Modal
        isOpen={showRejectModal}
        onClose={() => setShowRejectModal(false)}
        title="Reject Admission Application"
        description="Provide a formal reason. An automated clarification email will be delivered to the parent."
        size="sm"
      >
        <div className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Rejection / Non-Suitability Reason *
            </label>
            <textarea
              rows={3}
              required
              placeholder="e.g. Class capacity full for Class 8; candidate age criteria not met..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-rose-400 focus:outline-hidden"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
            <Button variant="outline" onClick={() => setShowRejectModal(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleConfirmRejection}>
              Confirm Rejection
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
