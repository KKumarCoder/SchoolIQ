"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Calendar as CalendarIcon,
  List,
  Clock,
  PhoneCall,
  Video,
  MapPin,
  MessageSquare,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Search,
  Check,
  ExternalLink,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { AdmissionsNav } from "@/components/admissions/AdmissionsNav";
import { FollowUp, FollowUpStatus, FollowUpType } from "@/types/admissions";
import { MOCK_FOLLOW_UPS, COUNSELLORS, MOCK_ENQUIRIES } from "@/data/admissions/mockData";

export const FollowUpsManagementView: React.FC = () => {
  const toast = useToast();

  const [followups, setFollowups] = useState<FollowUp[]>(MOCK_FOLLOW_UPS);
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [counsellorFilter, setCounsellorFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Modal State
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [newFollowUp, setNewFollowUp] = useState({
    enquiryId: MOCK_ENQUIRIES[0]?.id || "",
    date: "2026-02-05",
    time: "10:30 AM",
    type: "phone_call" as FollowUpType,
    assignedCounsellor: COUNSELLORS[0],
    notes: "",
    nextAction: "",
  });

  // Filtered Follow-ups
  const filteredFollowups = useMemo(() => {
    return followups.filter((item) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const match =
          item.studentName.toLowerCase().includes(q) ||
          item.parentName.toLowerCase().includes(q) ||
          item.enquiryNumber.toLowerCase().includes(q) ||
          item.contactNumber.includes(q);
        if (!match) return false;
      }
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (counsellorFilter !== "all" && item.assignedCounsellor !== counsellorFilter)
        return false;
      return true;
    });
  }, [followups, searchQuery, statusFilter, counsellorFilter]);

  // Metric counts
  const overdueCount = followups.filter((f) => f.status === "overdue").length;
  const scheduledCount = followups.filter((f) => f.status === "scheduled").length;
  const completedCount = followups.filter((f) => f.status === "completed").length;

  const handleMarkCompleted = (id: string) => {
    setFollowups((prev) =>
      prev.map((f) => (f.id === id ? { ...f, status: "completed" as FollowUpStatus } : f))
    );
    toast.success("Follow-up Marked as Completed", "Logged into enquiry timeline.");
  };

  const handleCreateFollowUp = (e: React.FormEvent) => {
    e.preventDefault();
    const matchedEnquiry =
      MOCK_ENQUIRIES.find((enq) => enq.id === newFollowUp.enquiryId) || MOCK_ENQUIRIES[0];

    const created: FollowUp = {
      id: `flw-${Math.floor(100 + Math.random() * 900)}`,
      enquiryId: matchedEnquiry.id,
      enquiryNumber: matchedEnquiry.enquiryNumber,
      studentName: matchedEnquiry.studentName,
      parentName: matchedEnquiry.parentName,
      contactNumber: matchedEnquiry.mobileNumber,
      interestedClass: matchedEnquiry.interestedClass,
      date: newFollowUp.date,
      time: newFollowUp.time,
      type: newFollowUp.type,
      assignedCounsellor: newFollowUp.assignedCounsellor,
      notes: newFollowUp.notes || "Follow-up meeting scheduled via Admissions Desk",
      nextAction: newFollowUp.nextAction,
      status: "scheduled",
    };

    setFollowups((prev) => [created, ...prev]);
    toast.success(
      "Follow-up Created",
      `Call with ${created.parentName} added to ${created.assignedCounsellor}'s schedule.`
    );
    setShowScheduleModal(false);
  };

  const getTypeIcon = (type: FollowUpType) => {
    switch (type) {
      case "phone_call":
        return <PhoneCall className="h-4 w-4 text-[#2563EB]" />;
      case "campus_visit":
        return <MapPin className="h-4 w-4 text-emerald-600" />;
      case "virtual_meeting":
        return <Video className="h-4 w-4 text-purple-600" />;
      case "whatsapp":
        return <MessageSquare className="h-4 w-4 text-[#00BFA6]" />;
      default:
        return <Clock className="h-4 w-4 text-slate-500" />;
    }
  };

  // Calendar dates for Feb 2026 (starts Sunday, 28 days)
  const daysInMonth = Array.from({ length: 28 }, (_, i) => i + 1);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Follow-up Management"
        subtitle="Schedule parent interactions, phone counselling calls, and campus visit appointments"
        breadcrumbs={[
          { label: "Admissions CRM", href: "/admissions/overview" },
          { label: "Follow-ups" },
        ]}
        actions={
          <div className="flex items-center gap-2.5">
            {/* View Mode Toggle Button */}
            <div className="flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200/60">
              <button
                onClick={() => setViewMode("list")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  viewMode === "list"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <List className="h-3.5 w-3.5" />
                <span>List View</span>
              </button>
              <button
                onClick={() => setViewMode("calendar")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  viewMode === "calendar"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <CalendarIcon className="h-3.5 w-3.5" />
                <span>Calendar View</span>
              </button>
            </div>

            <Button
              variant="teal"
              size="sm"
              icon={<Plus className="h-4 w-4" />}
              onClick={() => setShowScheduleModal(true)}
            >
              Schedule Follow-up
            </Button>
          </div>
        }
      />

      {/* Module Navigation Subbar */}
      <AdmissionsNav />

      {/* Metric Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-slate-100 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Scheduled & Due
            </span>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">
              {scheduledCount}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 text-[#2563EB]">
            <Clock className="h-5 w-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-100 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-rose-500">
              Overdue Attention
            </span>
            <p className="text-2xl font-extrabold text-rose-600 mt-1">
              {overdueCount}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <AlertTriangle className="h-5 w-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-100 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">
              Completed Follow-ups
            </span>
            <p className="text-2xl font-extrabold text-emerald-700 mt-1">
              {completedCount}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="relative w-full sm:max-w-md">
          <Input
            placeholder="Search by student, parent, or phone..."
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
            <option value="scheduled">Scheduled</option>
            <option value="overdue">Overdue</option>
            <option value="completed">Completed</option>
          </Select>

          <Select
            value={counsellorFilter}
            onChange={(e) => setCounsellorFilter(e.target.value)}
            className="w-40"
          >
            <option value="all">All Counsellors</option>
            {COUNSELLORS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {/* Mode 1: List View */}
      {viewMode === "list" && (
        <div className="space-y-3">
          {filteredFollowups.length === 0 ? (
            <div className="p-12 text-center rounded-3xl border border-dashed border-slate-200 bg-white">
              <p className="text-xs text-slate-400">
                No follow-ups match your selected criteria.
              </p>
            </div>
          ) : (
            filteredFollowups.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl border border-slate-100 bg-white shadow-2xs hover:border-slate-200 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 border border-slate-100">
                    {getTypeIcon(item.type)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h4 className="text-xs font-extrabold text-slate-900">
                        {item.studentName}
                      </h4>
                      <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                        {item.interestedClass}
                      </span>
                      <StatusBadge
                        variant={
                          item.status === "completed"
                            ? "success"
                            : item.status === "scheduled"
                            ? "info"
                            : "danger"
                        }
                        size="sm"
                      >
                        {item.status}
                      </StatusBadge>
                    </div>

                    <p className="text-xs text-slate-600 mt-1">
                      Parent: <strong className="text-slate-800">{item.parentName}</strong> •{" "}
                      <span className="font-mono text-[#2563EB]">{item.contactNumber}</span>
                    </p>

                    <p className="text-xs text-slate-500 mt-1">{item.notes}</p>

                    {item.nextAction && (
                      <p className="text-[11px] text-[#00BFA6] font-semibold mt-1">
                        🎯 Next Action: {item.nextAction}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-4 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
                  <div className="text-left md:text-right">
                    <p className="text-xs font-bold text-slate-900">{item.time}</p>
                    <p className="text-[11px] text-slate-400">{item.date}</p>
                    <p className="text-[10px] font-medium text-slate-500 mt-0.5">
                      {item.assignedCounsellor}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {item.status !== "completed" && (
                      <Button
                        variant="outline"
                        size="xs"
                        icon={<Check className="h-3.5 w-3.5 text-emerald-600" />}
                        onClick={() => handleMarkCompleted(item.id)}
                      >
                        Mark Done
                      </Button>
                    )}
                    <Link href={`/admissions/enquiries/${item.enquiryId}`}>
                      <Button
                        variant="ghost"
                        size="xs"
                        icon={<ExternalLink className="h-3.5 w-3.5" />}
                      >
                        Inspect
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Mode 2: Calendar View */}
      {viewMode === "calendar" && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-sm font-bold text-slate-900">
                February 2026 Follow-up Schedule
              </CardTitle>
              <p className="text-xs text-slate-500">
                Visual agenda of counselling calls and campus tours
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1 rounded-lg">
                February 2026
              </span>
            </div>
          </CardHeader>
          <CardContent>
            {/* Days of week header */}
            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-slate-400 uppercase tracking-wider pb-2 border-b border-slate-100">
              <span>Sun</span>
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
            </div>

            {/* Calendar month grid */}
            <div className="grid grid-cols-7 gap-1.5 pt-2">
              {daysInMonth.map((day) => {
                const dayStr = `2026-02-${String(day).padStart(2, "0")}`;
                const dayEvents = followups.filter((f) => f.date === dayStr);
                const isToday = day === 3;

                return (
                  <div
                    key={day}
                    className={`min-h-[90px] p-2 rounded-xl border transition-all ${
                      isToday
                        ? "border-[#00BFA6] bg-teal-50/20"
                        : "border-slate-100 bg-slate-50/40 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className={`text-xs font-bold ${
                          isToday
                            ? "flex h-5 w-5 items-center justify-center rounded-full bg-[#00BFA6] text-slate-950 text-[10px]"
                            : "text-slate-700"
                        }`}
                      >
                        {day}
                      </span>
                      {dayEvents.length > 0 && (
                        <span className="text-[10px] font-bold text-slate-400">
                          {dayEvents.length} call{dayEvents.length > 1 ? "s" : ""}
                        </span>
                      )}
                    </div>

                    {/* Events in day */}
                    <div className="space-y-1">
                      {dayEvents.map((ev) => (
                        <div
                          key={ev.id}
                          className={`px-1.5 py-0.5 rounded text-[10px] font-semibold truncate border ${
                            ev.status === "completed"
                              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                              : ev.status === "overdue"
                              ? "bg-rose-50 text-rose-800 border-rose-200"
                              : "bg-blue-50 text-blue-800 border-blue-200"
                          }`}
                          title={`${ev.time} - ${ev.studentName} (${ev.assignedCounsellor})`}
                        >
                          {ev.time} {ev.studentName}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Schedule Follow-up Modal */}
      <Modal
        isOpen={showScheduleModal}
        onClose={() => setShowScheduleModal(false)}
        title="Schedule New Follow-up Call"
        description="Select a registered enquiry and set a reminder for the assigned counsellor."
        size="md"
      >
        <form onSubmit={handleCreateFollowUp} className="space-y-4">
          <Select
            label="Select Prospective Student Enquiry *"
            value={newFollowUp.enquiryId}
            onChange={(e) =>
              setNewFollowUp({ ...newFollowUp, enquiryId: e.target.value })
            }
          >
            {MOCK_ENQUIRIES.map((enq) => (
              <option key={enq.id} value={enq.id}>
                {enq.enquiryNumber} — {enq.studentName} ({enq.interestedClass})
              </option>
            ))}
          </Select>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Date *"
              type="date"
              value={newFollowUp.date}
              onChange={(e) =>
                setNewFollowUp({ ...newFollowUp, date: e.target.value })
              }
            />

            <Input
              label="Time Slot *"
              value={newFollowUp.time}
              onChange={(e) =>
                setNewFollowUp({ ...newFollowUp, time: e.target.value })
              }
            />

            <Select
              label="Interaction Mode"
              value={newFollowUp.type}
              onChange={(e) =>
                setNewFollowUp({
                  ...newFollowUp,
                  type: e.target.value as FollowUpType,
                })
              }
            >
              <option value="phone_call">Phone Call</option>
              <option value="campus_visit">Campus Visit & Tour</option>
              <option value="virtual_meeting">Virtual Meeting</option>
              <option value="whatsapp">WhatsApp Text Follow-up</option>
            </Select>

            <Select
              label="Assign Counsellor *"
              value={newFollowUp.assignedCounsellor}
              onChange={(e) =>
                setNewFollowUp({
                  ...newFollowUp,
                  assignedCounsellor: e.target.value,
                })
              }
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
              Discussion Notes / Talking Points
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Inquire if parent received fee structure; clarify bus route details..."
              value={newFollowUp.notes}
              onChange={(e) =>
                setNewFollowUp({ ...newFollowUp, notes: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#00BFA6] focus:outline-hidden"
            />
          </div>

          <Input
            label="Next Action Reminder"
            placeholder="e.g. Schedule baseline entrance test"
            value={newFollowUp.nextAction}
            onChange={(e) =>
              setNewFollowUp({ ...newFollowUp, nextAction: e.target.value })
            }
          />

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
