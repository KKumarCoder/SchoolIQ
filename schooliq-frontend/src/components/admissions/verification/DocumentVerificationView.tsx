"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import {
  FileText,
  Search,
  Check,
  X,
  Eye,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { AdmissionsNav } from "@/components/admissions/AdmissionsNav";
import { ApplicationDocument } from "@/types/admissions";
import {
  apiFetchApplications,
  apiVerifyApplicationDocument,
} from "@/services/admissionsApiService";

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

  const [docList, setDocList] = useState<FlatDocItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [docTypeFilter, setDocTypeFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [selectedDocItem, setSelectedDocItem] = useState<FlatDocItem | null>(null);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [rejectionModalOpen, setRejectionModalOpen] = useState(false);
  const [rejectionReasonText, setRejectionReasonText] = useState("");
  const [savingAction, setSavingAction] = useState(false);

  const loadDocuments = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    const res = await apiFetchApplications();
    if (!res.success) {
      setErrorMsg(res.error || "Unable to fetch applications & documents from backend.");
      setLoading(false);
      return;
    }
    const flattened: FlatDocItem[] = res.data.flatMap((app) =>
      (app.documents || []).map((doc) => ({
        applicationId: app.id,
        applicationNumber: app.applicationNumber,
        studentName: app.studentName,
        appliedClass: app.appliedClass,
        parentContact: app.guardianMobile,
        doc,
      }))
    );
    setDocList(flattened);
    setLoading(false);
  }, []);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      void loadDocuments();
    });
    return () => cancelAnimationFrame(raf);
  }, [loadDocuments]);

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

  const handleApproveDoc = async (item: FlatDocItem) => {
    setSavingAction(true);
    const res = await apiVerifyApplicationDocument(
      item.applicationId,
      item.doc.id,
      "verified"
    );
    setSavingAction(false);
    if (!res.success) {
      toast.error("Verification Failed", res.error || "Could not verify document.");
      return;
    }
    toast.success("Document Verified", `${item.doc.label} persisted as verified in DB.`);
    setShowPreviewModal(false);
    void loadDocuments();
  };

  const handleRejectDoc = async () => {
    if (!selectedDocItem || !rejectionReasonText.trim()) {
      toast.error("Reason Required", "Please describe why the document was rejected.");
      return;
    }
    setSavingAction(true);
    const res = await apiVerifyApplicationDocument(
      selectedDocItem.applicationId,
      selectedDocItem.doc.id,
      "rejected",
      rejectionReasonText.trim()
    );
    setSavingAction(false);
    if (!res.success) {
      toast.error("Rejection Failed", res.error || "Could not save rejection.");
      return;
    }
    toast.warning("Document Rejected", "Status updated in PostgreSQL.");
    setRejectionModalOpen(false);
    setShowPreviewModal(false);
    setRejectionReasonText("");
    void loadDocuments();
  };

  const pendingCount = docList.filter((d) => d.doc.status === "pending").length;
  const verifiedCount = docList.filter((d) => d.doc.status === "verified").length;
  const rejectedCount = docList.filter((d) => d.doc.status === "rejected").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Document Verification Desk"
        subtitle="Authenticate student photos, birth certificates, TCs, and parent identity documents stored on Cloudflare R2"
        breadcrumbs={[
          { label: "Admissions CRM", href: "/admissions/overview" },
          { label: "Document Verification" },
        ]}
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={loadDocuments}
            leftIcon={<RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />}
          >
            Refresh Queue
          </Button>
        }
      />

      <AdmissionsNav />

      {errorMsg && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 flex items-center justify-between">
          <span className="flex items-center gap-2 text-xs text-rose-800">
            <AlertCircle className="h-4 w-4 text-rose-600" />
            {errorMsg}
          </span>
          <Button variant="outline" size="sm" onClick={loadDocuments}>
            Retry
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-slate-100 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
              Pending Verification
            </span>
            <p className="text-2xl font-extrabold text-amber-700 mt-1">{pendingCount}</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <FileText className="h-5 w-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-100 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">
              Verified &amp; Authentic
            </span>
            <p className="text-2xl font-extrabold text-emerald-700 mt-1">{verifiedCount}</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-100 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600">
              Rejected / Action Needed
            </span>
            <p className="text-2xl font-extrabold text-rose-700 mt-1">{rejectedCount}</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <AlertTriangle className="h-5 w-5" />
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-slate-100 p-4 shadow-2xs flex flex-col md:flex-row gap-3">
        <div className="flex-1">
          <Input
            placeholder="Search student, APP ID or document name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>
        <div className="flex items-center gap-3">
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="verified">Verified</option>
            <option value="rejected">Rejected</option>
          </Select>
          <Select value={docTypeFilter} onChange={(e) => setDocTypeFilter(e.target.value)}>
            <option value="all">All Document Types</option>
            <option value="student_photo">Student Photo</option>
            <option value="birth_certificate">Birth Certificate</option>
            <option value="transfer_certificate">Transfer Certificate</option>
            <option value="parent_id_proof">Parent ID Proof</option>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full py-12 text-center text-xs text-slate-400 animate-pulse">
            Loading uploaded admission documents from Neon DB...
          </div>
        ) : filteredDocs.length === 0 ? (
          <div className="col-span-full rounded-2xl bg-white border border-slate-100 py-12 text-center text-xs text-slate-400">
            No uploaded admission documents match your filter. Submit an application with files first.
          </div>
        ) : (
          filteredDocs.map((item) => (
            <div
              key={`${item.applicationId}-${item.doc.id}`}
              className="rounded-2xl bg-white border border-slate-100 p-4 shadow-2xs space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[11px] font-bold text-blue-600">
                    {item.applicationNumber}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900">{item.studentName}</h4>
                  <p className="text-[11px] text-slate-500">
                    {item.appliedClass} • {item.doc.label}
                  </p>
                </div>
                <StatusBadge
                  variant={
                    item.doc.status === "verified"
                      ? "success"
                      : item.doc.status === "rejected"
                        ? "danger"
                        : "warning"
                  }
                >
                  {item.doc.status}
                </StatusBadge>
              </div>

              {item.doc.rejectionReason && (
                <p className="text-[11px] text-rose-700 bg-rose-50 px-2.5 py-1.5 rounded-lg">
                  Reason: {item.doc.rejectionReason}
                </p>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 gap-2">
                <Button
                  variant="outline"
                  size="xs"
                  icon={<Eye className="h-3.5 w-3.5" />}
                  onClick={() => {
                    setSelectedDocItem(item);
                    setShowPreviewModal(true);
                  }}
                >
                  Inspect
                </Button>

                {item.doc.status !== "verified" && (
                  <Button
                    variant="teal"
                    size="xs"
                    disabled={savingAction}
                    icon={<Check className="h-3.5 w-3.5" />}
                    onClick={() => void handleApproveDoc(item)}
                  >
                    Verify
                  </Button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Preview & Verify Modal */}
      <Modal
        isOpen={showPreviewModal}
        onClose={() => setShowPreviewModal(false)}
        title={selectedDocItem ? `${selectedDocItem.doc.label} — ${selectedDocItem.studentName}` : "Inspect Document"}
        size="lg"
      >
        {selectedDocItem && (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 flex items-center justify-center min-h-[260px] overflow-hidden">
              {selectedDocItem.doc.previewUrl ? (
                selectedDocItem.doc.fileName?.toLowerCase().endsWith(".pdf") ? (
                  <iframe
                    src={selectedDocItem.doc.previewUrl}
                    className="w-full h-80 rounded-lg border-0"
                    title={selectedDocItem.doc.label}
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={selectedDocItem.doc.previewUrl}
                    alt={selectedDocItem.doc.label}
                    className="max-h-80 object-contain rounded-lg"
                  />
                )
              ) : (
                <p className="text-xs text-slate-400">No file URL attached for preview.</p>
              )}
            </div>

            <div className="flex items-center justify-between gap-2">
              <Button
                variant="outline"
                size="sm"
                icon={<X className="h-4 w-4 text-rose-500" />}
                onClick={() => setRejectionModalOpen(true)}
                disabled={savingAction}
              >
                Reject Document
              </Button>
              <Button
                variant="teal"
                size="sm"
                icon={<Check className="h-4 w-4" />}
                onClick={() => void handleApproveDoc(selectedDocItem)}
                disabled={savingAction}
              >
                Approve &amp; Mark Verified
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={rejectionModalOpen}
        onClose={() => setRejectionModalOpen(false)}
        title="Reject Document"
        size="sm"
      >
        <div className="space-y-4">
          <Input
            label="Reason for Rejection *"
            value={rejectionReasonText}
            onChange={(e) => setRejectionReasonText(e.target.value)}
            placeholder="e.g. Blurry scan, wrong birth certificate..."
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setRejectionModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleRejectDoc} disabled={savingAction}>
              Confirm Rejection
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
