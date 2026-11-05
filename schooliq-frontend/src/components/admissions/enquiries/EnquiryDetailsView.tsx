"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  PhoneCall,
  Mail,
  Clock,
  FileSpreadsheet,
  Plus,
  MessageSquare,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/Tabs";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { useToast } from "@/components/ui/Toast";
import { MOCK_ENQUIRIES, MOCK_FOLLOW_UPS, COUNSELLORS } from "@/data/admissions/mockData";
import { FollowUpType } from "@/types/admissions";

export const EnquiryDetailsView: React.FC = () => {
  const params = useParams();
  const toast = useToast();

  const enquiryId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const enquiry = MOCK_ENQUIRIES.find((e) => e.id === enquiryId) || MOCK_ENQUIRIES[0];

  const [activeTab, setActiveTab] = useState("timeline");
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [internalNotes, setInternalNotes] = useState(
    enquiry.notes || "Parent expressed keen interest in the robotics lab and CBSE curriculum."
  );
  const [newNote, setNewNote] = useState("");

  // Schedule follow-up modal state
  const [followUpDate, setFollowUpDate] = useState("2026-02-05");
  const [followUpTime, setFollowUpTime] = useState("11:00 AM");
  const [followUpType, setFollowUpType] = useState<FollowUpType>("phone_call");
  const [followUpNotes, setFollowUpNotes] = useState("");
  const [followUpCounsellor, setFollowUpCounsellor] = useState(enquiry.assignedCounsellor);

  // Filter follow-ups for this enquiry
  const relatedFollowups = MOCK_FOLLOW_UPS.filter((f) => f.enquiryId === enquiry.id);

  const handleAddNote = () => {
    if (!newNote.trim()) return;
    setInternalNotes((prev) => `${prev}\n\n[${new Date().toLocaleDateString()}] ${newNote.trim()}`);
    setNewNote("");
    toast.success("Note Saved", "Internal remark logged successfully.");
  };

  const handleScheduleFollowUp = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(
      "Follow-up Scheduled",
      `Call with ${enquiry.parentName} scheduled for ${followUpDate} at ${followUpTime}.`
    );
    setShowScheduleModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title={
          <div className="flex items-center gap-3">
            <span>{enquiry.studentName}</span>
            <span className="font-mono text-sm font-normal text-slate-400">
              ({enquiry.enquiryNumber})
            </span>
          </div>
        }
        subtitle={`Enquiry for ${enquiry.interestedClass} • Logged via ${enquiry.source}`}
        breadcrumbs={[
          { label: "Admissions CRM", href: "/admissions/overview" },
          { label: "Enquiries", href: "/admissions/enquiries" },
          { label: enquiry.enquiryNumber },
        ]}
        actions={
          <div className="flex items-center gap-2.5">
            <Link href="/admissions/enquiries">
              <Button
                variant="outline"
                size="sm"
                icon={<ArrowLeft className="h-4 w-4" />}
              >
                Back
              </Button>
            </Link>

            <Button
              variant="outline"
              size="sm"
              icon={<Clock className="h-4 w-4" />}
              onClick={() => setShowScheduleModal(true)}
            >
              Schedule Follow-up
            </Button>

            <Link href={`/admissions/applications/new?enquiryId=${enquiry.id}`}>
              <Button
                variant="teal"
                size="sm"
                icon={<FileSpreadsheet className="h-4 w-4" />}
              >
                Convert to Application
              </Button>
            </Link>
          </div>
        }
      />

      {/* Profile Overview Card & Quick Stats Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Student & Parent Card (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <Card>
            <CardHeader className="pb-3 border-b border-slate-100">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Prospective Student
                </span>
                <StatusBadge
                  variant={
                    enquiry.status === "new"
                      ? "info"
                      : enquiry.status === "contacted"
                      ? "teal"
                      : enquiry.status === "converted"
                      ? "success"
                      : "warning"
                  }
                  size="sm"
                >
                  {enquiry.status.replace("_", " ")}
                </StatusBadge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  {enquiry.studentName}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Interested in{" "}
                  <strong className="text-slate-800">{enquiry.interestedClass}</strong>
                </p>
              </div>

              <div className="space-y-2.5 text-xs text-slate-600 divide-y divide-slate-100 pt-1">
                <div className="flex items-center justify-between pt-2">
                  <span className="text-slate-400">Gender & DOB:</span>
                  <span className="font-semibold text-slate-800">
                    {enquiry.gender} • {enquiry.dateOfBirth}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-slate-400">Previous School:</span>
                  <span className="font-semibold text-slate-800 text-right">
                    {enquiry.previousSchool || "Not specified"}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-slate-400">Parent/Guardian:</span>
                  <span className="font-semibold text-slate-800">
                    {enquiry.parentName} ({enquiry.relationship})
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-slate-400">Mobile:</span>
                  <span className="font-mono font-semibold text-[#2563EB]">
                    {enquiry.mobileNumber}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-slate-400">Email:</span>
                  <span className="font-medium text-slate-800 truncate max-w-[160px]">
                    {enquiry.email}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-slate-400">City / Address:</span>
                  <span className="font-medium text-slate-800 text-right truncate max-w-[160px]">
                    {enquiry.address}, {enquiry.city}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Counsellor Card */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Assigned Counsellor
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#081B4B] text-teal-300 font-bold text-xs">
                    {enquiry.assignedCounsellor
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">
                      {enquiry.assignedCounsellor}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Senior Admissions Counsellor
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="xs"
                  onClick={() => setShowScheduleModal(true)}
                >
                  Call
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Tabbed Activity, Communication, Notes (8 cols) */}
        <div className="lg:col-span-8">
          <Card className="h-full">
            <CardContent className="pt-4">
              <Tabs value={activeTab} onValueChange={setActiveTab} variant="pills">
                <TabsList>
                  <TabsTrigger value="timeline">Activity Timeline</TabsTrigger>
                  <TabsTrigger value="followups">
                    Follow-ups ({relatedFollowups.length})
                  </TabsTrigger>
                  <TabsTrigger value="notes">Internal Notes</TabsTrigger>
                  <TabsTrigger value="communication">Communication</TabsTrigger>
                </TabsList>

                {/* Tab: Activity Timeline */}
                <TabsContent value="timeline" className="pt-4 space-y-4">
                  <div className="relative pl-6 space-y-5 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-200">
                    {enquiry.timeline && enquiry.timeline.length > 0 ? (
                      enquiry.timeline.map((item) => (
                        <div key={item.id} className="relative">
                          <span className="absolute -left-[23px] top-1.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#00BFA6] shadow-xs" />
                          <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
                            <div className="flex items-center justify-between">
                              <h4 className="text-xs font-bold text-slate-900">
                                {item.title}
                              </h4>
                              <span className="text-[10px] text-slate-400 font-medium">
                                {item.timestamp}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 mt-1">
                              {item.description}
                            </p>
                            <p className="text-[10px] font-bold text-slate-400 mt-2">
                              By: {item.performedBy}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-400 py-6 text-center">
                        No activity records logged yet.
                      </p>
                    )}
                  </div>
                </TabsContent>

                {/* Tab: Follow-ups */}
                <TabsContent value="followups" className="pt-4 space-y-3">
                  <div className="flex items-center justify-between pb-2">
                    <span className="text-xs font-semibold text-slate-500">
                      Scheduled & Past interactions
                    </span>
                    <Button
                      variant="teal"
                      size="xs"
                      icon={<Plus className="h-3 w-3" />}
                      onClick={() => setShowScheduleModal(true)}
                    >
                      Schedule New Follow-up
                    </Button>
                  </div>

                  {relatedFollowups.length > 0 ? (
                    relatedFollowups.map((flw) => (
                      <div
                        key={flw.id}
                        className="p-3.5 rounded-2xl border border-slate-100 bg-white shadow-2xs flex items-start justify-between gap-3"
                      >
                        <div className="flex items-start gap-3">
                          <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                            <PhoneCall className="h-4 w-4" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-xs text-slate-900">
                                {flw.date} at {flw.time}
                              </span>
                              <StatusBadge
                                variant={
                                  flw.status === "completed"
                                    ? "success"
                                    : flw.status === "scheduled"
                                    ? "info"
                                    : "danger"
                                }
                                size="sm"
                              >
                                {flw.status}
                              </StatusBadge>
                            </div>
                            <p className="text-xs text-slate-600 mt-1">{flw.notes}</p>
                            {flw.nextAction && (
                              <p className="text-[11px] text-[#00BFA6] font-semibold mt-1">
                                Next: {flw.nextAction}
                              </p>
                            )}
                          </div>
                        </div>

                        <span className="text-[10px] text-slate-400 font-medium">
                          {flw.assignedCounsellor}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-10 rounded-2xl border border-dashed border-slate-200">
                      <p className="text-xs text-slate-400">
                        No follow-up calls logged for this student yet.
                      </p>
                      <Button
                        variant="outline"
                        size="xs"
                        className="mt-2"
                        onClick={() => setShowScheduleModal(true)}
                      >
                        Schedule First Call
                      </Button>
                    </div>
                  )}
                </TabsContent>

                {/* Tab: Internal Notes */}
                <TabsContent value="notes" className="pt-4 space-y-4">
                  <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                    <h4 className="text-xs font-bold text-slate-900 mb-2">
                      Counsellor Remarks & Observations
                    </h4>
                    <pre className="text-xs text-slate-700 font-sans whitespace-pre-wrap leading-relaxed">
                      {internalNotes}
                    </pre>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-slate-700">
                      Add New Note
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Add an internal observation, parent preferences, fee concession request..."
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#00BFA6] focus:outline-hidden"
                    />
                    <div className="flex justify-end">
                      <Button variant="teal" size="sm" onClick={handleAddNote}>
                        Append Note
                      </Button>
                    </div>
                  </div>
                </TabsContent>

                {/* Tab: Communication History */}
                <TabsContent value="communication" className="pt-4 space-y-3">
                  <div className="rounded-2xl border border-slate-100 bg-white p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-900">
                      <span className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-[#2563EB]" />
                        <span>Welcome Brochure Email Dispatched</span>
                      </span>
                      <span className="text-[10px] text-slate-400 font-normal">
                        2026-02-01 10:35 AM
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      Sent automated SchoolIQ admissions brochure & fee structure to{" "}
                      {enquiry.email}.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-100 bg-white p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-900">
                      <span className="flex items-center gap-2">
                        <MessageSquare className="h-4 w-4 text-emerald-600" />
                        <span>WhatsApp Confirmation Ping</span>
                      </span>
                      <span className="text-[10px] text-slate-400 font-normal">
                        2026-02-01 10:36 AM
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      Greeting message with campus location pin delivered to{" "}
                      {enquiry.mobileNumber}.
                    </p>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Schedule Follow-up Modal */}
      <Modal
        isOpen={showScheduleModal}
        onClose={() => setShowScheduleModal(false)}
        title="Schedule Follow-up"
        description={`Set a scheduled touchpoint with parent ${enquiry.parentName} (${enquiry.mobileNumber})`}
        size="md"
      >
        <form onSubmit={handleScheduleFollowUp} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Follow-up Date *"
              type="date"
              value={followUpDate}
              onChange={(e) => setFollowUpDate(e.target.value)}
            />

            <Input
              label="Time Slot *"
              value={followUpTime}
              placeholder="e.g. 11:30 AM"
              onChange={(e) => setFollowUpTime(e.target.value)}
            />

            <Select
              label="Interaction Mode *"
              value={followUpType}
              onChange={(e) => setFollowUpType(e.target.value as FollowUpType)}
            >
              <option value="phone_call">Phone Call</option>
              <option value="campus_visit">Campus Visit</option>
              <option value="virtual_meeting">Virtual Video Call</option>
              <option value="whatsapp">WhatsApp Follow-up</option>
              <option value="email">Email</option>
            </Select>

            <Select
              label="Assigned Counsellor *"
              value={followUpCounsellor}
              onChange={(e) => setFollowUpCounsellor(e.target.value)}
            >
              {COUNSELLORS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Purpose & Agenda *
            </label>
            <textarea
              rows={2}
              required
              placeholder="e.g. Discuss bus route availability and schedule baseline evaluation..."
              value={followUpNotes}
              onChange={(e) => setFollowUpNotes(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#00BFA6] focus:outline-hidden"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button
              variant="outline"
              type="button"
              onClick={() => setShowScheduleModal(false)}
            >
              Cancel
            </Button>
            <Button variant="teal" type="submit">
              Confirm Schedule
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
