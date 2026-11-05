"use client";

import React, { useState, useMemo } from "react";
import {
  FileText,
  Search,
  Check,
  X,
  Eye,
  AlertTriangle,
  CheckCircle2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { AdmissionsNav } from "@/components/admissions/AdmissionsNav";
import { MOCK_APPLICATIONS } from "@/data/admissions/mockData";
import {
  ApplicationDocument,
  DocumentVerificationStatus,
} from "@/types/admissions";

interface FlatDocItem {
  applicationId: string;
  applicationNumber: string;
  studentName: string;
  appliedClass: string;
  parentContact: string;
  doc: ApplicationDocument;
}

export const DocumentVerificationView: React.FC = () => {
  const toast = useToast();

  // Flatten all documents across mock applications
  const [docList, setDocList] = useState<FlatDocItem[]>(() => {
    return MOCK_APPLICATIONS.flatMap((app) =>
      app.documents.map((doc) => ({
        applicationId: app.id,
        applicationNumber: app.applicationNumber,
        studentName: app.studentName,
        appliedClass: app.appliedClass,
        parentContact: app.guardianMobile,
        doc,
      }))
    );
  });

  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [docTypeFilter, setDocTypeFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Preview / Verification Modal
  const [selectedDocItem, setSelectedDocItem] = useState<FlatDocItem | null>(null);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [rejectionModalOpen, setRejectionModalOpen] = useState(false);
  const [rejectionReasonText, setRejectionReasonText] = useState("");
  const [zoomLevel, setZoomLevel] = useState(100);

  // Filter
  const filteredDocs = useMemo(() => {
    return docList.filter((item) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matches =
          item.studentName.toLowerCase().includes(q) ||
          item.applicationNumber.toLowerCase().includes(q) ||
          item.doc.label.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (statusFilter !== "all" && item.doc.status !== statusFilter) return false;
      if (docTypeFilter !== "all" && item.doc.type !== docTypeFilter) return false;
      return true;
    });
  }, [docList, searchQuery, statusFilter, docTypeFilter]);

  const handleApproveDoc = (item: FlatDocItem) => {
    setDocList((prev) =>
      prev.map((d) =>
        d.doc.id === item.doc.id
          ? {
            ...d,
            doc: {
              ...d.doc,
              status: "verified" as DocumentVerificationStatus,
              verifiedBy: "Registrar Desk",
              verifiedAt: new Date().toISOString().slice(0, 10),
            },
          }
          : d
      )
    );
    toast.success("Document Verified", `${item.doc.label} marked as valid.`);
    setShowPreviewModal(false);
  };

  const handleRejectDoc = () => {
    if (!selectedDocItem || !rejectionReasonText.trim()) {
      toast.error("Reason Required", "Please describe why the document was rejected.");
      return;
    }

    setDocList((prev) =>
      prev.map((d) =>
        d.doc.id === selectedDocItem.doc.id
          ? {
            ...d,
            doc: {
              ...d.doc,
              status: "rejected" as DocumentVerificationStatus,
              rejectionReason: rejectionReasonText,
            },
          }
          : d
      )
    );
    toast.warning("Document Rejected", "Re-upload notification queued for applicant.");
    setRejectionModalOpen(false);
    setShowPreviewModal(false);
    setRejectionReasonText("");
  };

  const pendingCount = docList.filter((d) => d.doc.status === "pending").length;
  const verifiedCount = docList.filter((d) => d.doc.status === "verified").length;
  const rejectedCount = docList.filter((d) => d.doc.status === "rejected").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Document Verification Desk"
        subtitle="Review, approve, and authenticate municipal birth certificates, transfer certificates, and identity documents"
        breadcrumbs={[
          { label: "Admissions CRM", href: "/admissions/overview" },
          { label: "Document Verification" },
        ]}
      />

      {/* Module Navigation Subbar */}
      <AdmissionsNav />

      {/* Quick Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-slate-100 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
              Pending Verification
            </span>
            <p className="text-2xl font-extrabold text-amber-700 mt-1">
              {pendingCount}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <FileText className="h-5 w-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-100 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">
              Verified & Authenticated
            </span>
            <p className="text-2xl font-extrabold text-emerald-700 mt-1">
              {verifiedCount}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-100 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-rose-500">
              Rejected (Action Req)
            </span>
            <p className="text-2xl font-extrabold text-rose-600 mt-1">
              {rejectedCount}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <AlertTriangle className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="relative w-full sm:max-w-md">
          <Input
            placeholder="Search by student, application number, or document..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            prefixIcon={<Search className="h-4 w-4 text-slate-400" />}
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-36"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="verified">Verified</option>
            <option value="rejected">Rejected</option>
          </Select>

          <Select
            value={docTypeFilter}
            onChange={(e) => setDocTypeFilter(e.target.value)}
            className="w-44"
          >
            <option value="all">All Document Types</option>
            <option value="birth_certificate">Birth Certificate</option>
            <option value="previous_school_records">School Records</option>
            <option value="transfer_certificate">Transfer Certificate</option>
            <option value="student_photo">Student Photo</option>
            <option value="parent_id_proof">Parent ID Proof</option>
          </Select>
        </div>
      </div>

      {/* Documents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDocs.map((item) => (
          <div
            key={item.doc.id}
            className="p-4 rounded-2xl border border-slate-100 bg-white shadow-2xs hover:shadow-md transition-shadow flex flex-col justify-between space-y-3"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <span className="font-mono text-[10px] font-bold text-[#2563EB]">
                  {item.applicationNumber}
                </span>
                <StatusBadge
                  variant={
                    item.doc.status === "verified"
                      ? "success"
                      : item.doc.status === "rejected"
                        ? "danger"
                        : "warning"
                  }
                  size="sm"
                >
                  {item.doc.status}
                </StatusBadge>
              </div>

              <div className="mt-2">
                <h4 className="text-xs font-bold text-slate-900 truncate">
                  {item.doc.label}
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Student: <strong className="text-slate-800">{item.studentName}</strong> (
                  {item.appliedClass})
                </p>
                <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                  File: {item.doc.fileName || "document.pdf"} • {item.doc.fileSize || "1.2 MB"}
                </p>
              </div>

              {item.doc.rejectionReason && (
                <p className="mt-2 text-[11px] text-rose-600 bg-rose-50 p-2 rounded-lg border border-rose-100">
                  ⚠️ {item.doc.rejectionReason}
                </p>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <Button
                variant="outline"
                size="xs"
                icon={<Eye className="h-3 w-3" />}
                onClick={() => {
                  setSelectedDocItem(item);
                  setZoomLevel(100);
                  setShowPreviewModal(true);
                }}
              >
                Inspect
              </Button>

              <div className="flex items-center gap-1.5">
                {item.doc.status !== "verified" && (
                  <Button
                    variant="teal"
                    size="xs"
                    icon={<Check className="h-3 w-3" />}
                    onClick={() => handleApproveDoc(item)}
                  >
                    Verify
                  </Button>
                )}
                {item.doc.status !== "rejected" && (
                  <Button
                    variant="ghost"
                    size="xs"
                    className="text-rose-600 hover:bg-rose-50"
                    icon={<X className="h-3 w-3" />}
                    onClick={() => {
                      setSelectedDocItem(item);
                      setRejectionModalOpen(true);
                    }}
                  >
                    Reject
                  </Button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Document Preview & Verification Modal */}
      {selectedDocItem && (
        <Modal
          isOpen={showPreviewModal}
          onClose={() => setShowPreviewModal(false)}
          title={`Document Verification: ${selectedDocItem.doc.label}`}
          description={`Applicant: ${selectedDocItem.studentName} (${selectedDocItem.applicationNumber}) • Contact: ${selectedDocItem.parentContact}`}
          size="lg"
        >
          <div className="space-y-4">
            {/* Toolbar */}
            <div className="flex items-center justify-between p-2 rounded-xl bg-slate-100 border border-slate-200 text-xs">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setZoomLevel((z) => Math.min(z + 20, 200))}
                  className="p-1 rounded hover:bg-white text-slate-600"
                  title="Zoom In"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setZoomLevel((z) => Math.max(z - 20, 60))}
                  className="p-1 rounded hover:bg-white text-slate-600"
                  title="Zoom Out"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <span className="font-mono text-[11px] text-slate-500 pl-1">
                  {zoomLevel}%
                </span>
              </div>

              <span className="font-semibold text-slate-700">
                Official Municipal Record Scan
              </span>
            </div>

            {/* Simulated Document Viewer Canvas */}
            <div className="h-80 w-full overflow-auto rounded-2xl bg-slate-900 p-4 flex items-center justify-center">
              <div
                style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: "center" }}
                className="w-full max-w-sm rounded-xl bg-white p-6 shadow-2xl text-slate-800 text-center space-y-3 transition-transform"
              >
                <div className="flex justify-center">
                  <div className="h-12 w-12 rounded-full border-2 border-slate-300 flex items-center justify-center text-[10px] font-bold text-slate-400">
                    SEAL
                  </div>
                </div>
                <h4 className="font-serif font-bold text-sm tracking-wide uppercase text-slate-900">
                  Government of NCT of Delhi
                </h4>
                <p className="text-[10px] uppercase font-bold text-slate-500">
                  Department of Health & Family Welfare
                </p>
                <div className="py-2 border-y border-slate-200 text-left text-[11px] space-y-1">
                  <p>
                    <strong>Name:</strong> {selectedDocItem.studentName}
                  </p>
                  <p>
                    <strong>Father:</strong> Rajesh Sharma
                  </p>
                  <p>
                    <strong>Date of Birth:</strong> 14 May 2018
                  </p>
                  <p>
                    <strong>Place of Birth:</strong> New Delhi
                  </p>
                </div>
                <p className="text-[9px] text-slate-400 font-mono">
                  Verified against State Birth Registry Index #DL-2018-99214
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <Button
                variant="ghost"
                onClick={() => setShowPreviewModal(false)}
              >
                Close Preview
              </Button>
              <Button
                variant="outline"
                className="text-rose-600 hover:bg-rose-50 border-rose-200"
                onClick={() => setRejectionModalOpen(true)}
              >
                Reject Document
              </Button>
              <Button
                variant="teal"
                icon={<Check className="h-4 w-4" />}
                onClick={() => handleApproveDoc(selectedDocItem)}
              >
                Approve & Mark Verified
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Rejection Reason Modal */}
      <Modal
        isOpen={rejectionModalOpen}
        onClose={() => setRejectionModalOpen(false)}
        title="Reject Document"
        size="sm"
      >
        <div className="space-y-3.5">
          <p className="text-xs text-slate-500">
            Specify the reason for rejection. This notification will be displayed to
            the parent to re-upload a compliant scan.
          </p>

          <textarea
            rows={3}
            placeholder="e.g. Document image is blurry; countersignature missing..."
            value={rejectionReasonText}
            onChange={(e) => setRejectionReasonText(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-rose-400 focus:outline-hidden"
          />

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
            <Button variant="outline" onClick={() => setRejectionModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleRejectDoc}>
              Confirm Rejection
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
