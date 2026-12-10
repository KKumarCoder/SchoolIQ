"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  PhoneCall,
  Mail,
  Clock,
  FileSpreadsheet,
  Plus,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { useToast } from "@/components/ui/Toast";
import { Application, Enquiry, FollowUp, FollowUpType } from "@/types/admissions";
import {
  apiCreateFollowUp,
  apiFetchCounsellors,
  apiFetchEnquiryById,
  apiUpdateEnquiry,
  StaffCounsellor,
} from "@/services/admissionsApiService";

export const EnquiryDetailsView: React.FC = () => {
  const params = useParams();
  const toast = useToast();

  const enquiryId = Array.isArray(params?.id) ? params.id[0] : params?.id || "";

  const [enquiry, setEnquiry] = useState<Enquiry | null>(null);
  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const [linkedApp, setLinkedApp] = useState<Application | null>(null);
  const [counsellors, setCounsellors] = useState<StaffCounsellor[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [internalNotes, setInternalNotes] = useState("");
  const [newNote, setNewNote] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [followUpDate, setFollowUpDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [followUpTime, setFollowUpTime] = useState("11:00");
  const [followUpType, setFollowUpType] = useState<FollowUpType>("phone_call");
  const [followUpNotes, setFollowUpNotes] = useState("");
  const [followUpCounsellor, setFollowUpCounsellor] = useState("");

  const loadDetails = useCallback(async () => {
    if (!enquiryId) return;
    setLoading(true);
    setErrorMsg(null);
    const [detRes, staffRes] = await Promise.all([
      apiFetchEnquiryById(enquiryId),
      apiFetchCounsellors(),
    ]);
    if (!detRes.success || !detRes.data) {
      setErrorMsg(detRes.error || "Enquiry record not found.");
      setLoading(false);
      return;
    }
    setEnquiry(detRes.data.enquiry);
    setFollowUps(detRes.data.followUps);
    setLinkedApp(detRes.data.application);
    setInternalNotes(detRes.data.enquiry.notes || "");
    if (staffRes.success) {
      setCounsellors(staffRes.data);
      setFollowUpCounsellor(
        detRes.data.enquiry.assignedCounsellor || staffRes.data[0]?.name || ""
      );
    }
    setLoading(false);
  }, [enquiryId]);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      void loadDetails();
    });
    return () => cancelAnimationFrame(raf);
  }, [loadDetails]);

  const handleAddNote = async () => {
    if (!newNote.trim() || !enquiry) return;
    setSavingNote(true);
    const updatedNotes = internalNotes
      ? `${internalNotes}\n[${new Date().toLocaleDateString("en-IN")}] ${newNote.trim()}`
      : `[${new Date().toLocaleDateString("en-IN")}] ${newNote.trim()}`;
    const res = await apiUpdateEnquiry(enquiry.id, { notes: updatedNotes });
    setSavingNote(false);
    if (!res.success) {
      toast.error("Save Failed", res.error || "Unable to persist notes.");
      return;
    }
    setInternalNotes(updatedNotes);
    setNewNote("");
    toast.success("Note Saved", "Remark stored in Neon database.");
  };

  const handleScheduleFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!enquiry || !followUpDate) return;

    const scheduledAt = new Date(
      `${followUpDate}T${followUpTime || "11:00"}:00`
    ).toISOString();
    const res = await apiCreateFollowUp(enquiry.id, {
      scheduledAt,
      type: followUpType.toUpperCase(),
      conductedBy: followUpCounsellor || undefined,
      outcomeNotes: followUpNotes || undefined,
    });

    if (!res.success) {
      toast.error("Schedule Failed", res.error || "Could not schedule follow-up.");
      return;
    }
    toast.success("Follow-up Scheduled", `Scheduled for ${followUpDate}.`);
    setShowScheduleModal(false);
    setFollowUpNotes("");
    void loadDetails();
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-16 rounded-2xl bg-white animate-pulse" />
        <div className="h-64 rounded-2xl bg-white animate-pulse" />
      </div>
    );
  }

  if (errorMsg || !enquiry) {
    return (
      <div className="space-y-6">
        <PageHeader title="Enquiry Details" subtitle="Admission enquiry details." />
        <Card className="p-10 text-center space-y-3">
          <AlertCircle className="h-8 w-8 text-rose-500 mx-auto" />
          <p className="text-xs text-slate-600">{errorMsg || "Enquiry not found."}</p>
          <Link href="/admissions/enquiries">
            <Button variant="outline" size="sm">Back to Enquiries</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={
          <div className="flex items-center gap-3">
            <span>{enquiry.studentName}</span>
            <span className="font-mono text-sm font-normal text-slate-400">
              ({enquiry.enquiryNumber})
            </span>
          </div>
        }
        subtitle={`Enquiry for ${enquiry.interestedClass} • Source: ${enquiry.source}`}
        breadcrumbs={[
          { label: "Admissions CRM", href: "/admissions/overview" },
          { label: "Enquiries", href: "/admissions/enquiries" },
          { label: enquiry.enquiryNumber },
        ]}
        actions={
          <div className="flex items-center gap-2.5 flex-wrap">
            <Link href="/admissions/enquiries">
              <Button variant="outline" size="sm" icon={<ArrowLeft className="h-4 w-4" />}>
                Back
              </Button>
            </Link>
            <Button
              variant="outline"
              size="sm"
              icon={<Plus className="h-4 w-4" />}
              onClick={() => setShowScheduleModal(true)}
            >
              Schedule Follow-up
            </Button>
            {linkedApp ? (
              <Link href={`/admissions/applications/${linkedApp.id}`}>
                <Button variant="teal" size="sm" icon={<ExternalLink className="h-4 w-4" />}>
                  View Linked Application ({linkedApp.applicationNumber})
                </Button>
              </Link>
            ) : (
              <Link href={`/admissions/applications/new?enquiryId=${enquiry.id}`}>
                <Button variant="teal" size="sm" icon={<FileSpreadsheet className="h-4 w-4" />}>
                  Convert to Application →
                </Button>
              </Link>
            )}
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-bold text-slate-900">
                Lead &amp; Guardian Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-400">Parent / Guardian</span>
                <span className="font-bold text-slate-900">
                  {enquiry.parentName} ({enquiry.relationship})
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-400">Mobile</span>
                <span className="font-mono font-semibold text-blue-600 flex items-center gap-1">
                  <PhoneCall className="h-3.5 w-3.5" />
                  {enquiry.mobileNumber}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-400">Email</span>
                <span className="text-slate-800 flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  {enquiry.email || "Not provided"}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-400">Previous School</span>
                <span className="text-slate-800">{enquiry.previousSchool || "—"}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-400">City / Address</span>
                <span className="text-slate-800 text-right">
                  {[enquiry.address, enquiry.city].filter(Boolean).join(", ") || "—"}
                </span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-slate-400">Assigned Counsellor</span>
                <span className="font-bold text-slate-900">{enquiry.assignedCounsellor}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-bold text-slate-900">Counsellor Notes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 text-xs text-slate-700 whitespace-pre-line min-h-[70px]">
                {internalNotes || "No internal remarks logged yet."}
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder="Add call or visit note..."
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                />
                <Button variant="teal" size="sm" onClick={handleAddNote} disabled={savingNote}>
                  {savingNote ? "Saving..." : "Add"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-7">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Clock className="h-4 w-4 text-blue-600" />
                Follow-up History ({followUps.length})
              </CardTitle>
              <Button variant="outline" size="sm" onClick={() => setShowScheduleModal(true)}>
                + Schedule
              </Button>
            </CardHeader>
            <CardContent>
              {followUps.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-400">
                  No follow-ups logged for this enquiry yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {followUps.map((f) => (
                    <div
                      key={f.id}
                      className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-xs font-bold text-slate-900">
                          {f.type.replace("_", " ").toUpperCase()} • {f.date} ({f.time})
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          By: {f.assignedCounsellor} {f.notes ? `• ${f.notes}` : ""}
                        </p>
                      </div>
                      <StatusBadge variant={f.status === "completed" ? "success" : "warning"}>
                        {f.status}
                      </StatusBadge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Modal
        isOpen={showScheduleModal}
        onClose={() => setShowScheduleModal(false)}
        title={`Schedule Follow-up: ${enquiry.studentName}`}
      >
        <form onSubmit={handleScheduleFollowUp} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Date *"
              type="date"
              value={followUpDate}
              onChange={(e) => setFollowUpDate(e.target.value)}
            />
            <Input
              label="Time *"
              type="time"
              value={followUpTime}
              onChange={(e) => setFollowUpTime(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Type"
              value={followUpType}
              onChange={(e) => setFollowUpType(e.target.value as FollowUpType)}
            >
              <option value="phone_call">Phone Call</option>
              <option value="campus_visit">Campus Visit</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="video_meeting">Video Meeting</option>
            </Select>
            <Select
              label="Counsellor"
              value={followUpCounsellor}
              onChange={(e) => setFollowUpCounsellor(e.target.value)}
            >
              <option value="">Unassigned</option>
              {counsellors.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>
          <Input
            label="Agenda / Notes"
            value={followUpNotes}
            onChange={(e) => setFollowUpNotes(e.target.value)}
            placeholder="Discussion notes..."
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setShowScheduleModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="teal">
              Save Follow-up
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
