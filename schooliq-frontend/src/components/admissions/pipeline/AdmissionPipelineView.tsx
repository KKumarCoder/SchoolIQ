"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  ExternalLink,
  X,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { useToast } from "@/components/ui/Toast";
import { AdmissionsNav } from "@/components/admissions/AdmissionsNav";
import { MOCK_PIPELINE_CARDS, COUNSELLORS } from "@/data/admissions/mockData";
import { PipelineCard, PipelineStage } from "@/types/admissions";
import { apiUpdatePipelineStage } from "@/services/admissionsApiService";

interface StageConfig {
  id: PipelineStage;
  title: string;
  badgeColor: string;
}

const PIPELINE_STAGES: StageConfig[] = [
  { id: "new_enquiry", title: "New Enquiry", badgeColor: "bg-blue-100 text-blue-800" },
  { id: "contacted", title: "Contacted", badgeColor: "bg-teal-100 text-teal-800" },
  { id: "follow_up", title: "Follow-up", badgeColor: "bg-amber-100 text-amber-800" },
  { id: "app_started", title: "App Started", badgeColor: "bg-indigo-100 text-indigo-800" },
  { id: "app_submitted", title: "App Submitted", badgeColor: "bg-purple-100 text-purple-800" },
  { id: "under_review", title: "Under Review", badgeColor: "bg-cyan-100 text-cyan-800" },
  { id: "approved", title: "Approved", badgeColor: "bg-emerald-100 text-emerald-800" },
  { id: "admitted", title: "Admitted", badgeColor: "bg-green-200 text-green-900" },
  { id: "rejected", title: "Rejected", badgeColor: "bg-slate-200 text-slate-700" },
];

export const AdmissionPipelineView: React.FC = () => {
  const toast = useToast();
  const [cards, setCards] = useState<PipelineCard[]>(MOCK_PIPELINE_CARDS);
  const [searchQuery, setSearchQuery] = useState("");
  const [counsellorFilter, setCounsellorFilter] = useState("all");
  const [classFilter, setClassFilter] = useState("all");

  // Detail Drawer State
  const [selectedCard, setSelectedCard] = useState<PipelineCard | null>(null);

  // Filter cards
  const filteredCards = useMemo(() => {
    return cards.filter((c) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matches =
          c.studentName.toLowerCase().includes(q) ||
          c.referenceNumber.toLowerCase().includes(q) ||
          c.parentName.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (counsellorFilter !== "all" && c.counsellor !== counsellorFilter) return false;
      if (classFilter !== "all" && c.interestedClass !== classFilter) return false;
      return true;
    });
  }, [cards, searchQuery, counsellorFilter, classFilter]);

  // Stage Movement Handler (interactive & persisted)
  const handleMoveStage = (cardId: string, newStage: PipelineStage) => {
    setCards((prev) =>
      prev.map((card) =>
        card.id === cardId
          ? {
              ...card,
              stage: newStage,
              daysInStage: 0,
              lastActivity: "Just now",
            }
          : card
      )
    );

    const targetStageTitle =
      PIPELINE_STAGES.find((s) => s.id === newStage)?.title || newStage;
    toast.success(
      "Pipeline Stage Updated",
      `Moved applicant to "${targetStageTitle}".`
    );

    if (selectedCard && selectedCard.id === cardId) {
      setSelectedCard((prev) => (prev ? { ...prev, stage: newStage } : null));
    }

    // Persist to Neon PostgreSQL backend
    apiUpdatePipelineStage(cardId, newStage.toUpperCase());
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Admission Progression Pipeline"
        subtitle="Visual end-to-end stage board from initial lead to confirmed student enrollment"
        breadcrumbs={[
          { label: "Admissions CRM", href: "/admissions/overview" },
          { label: "Pipeline" },
        ]}
      />

      {/* Module Navigation Subbar */}
      <AdmissionsNav />

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="relative w-full sm:max-w-md">
          <Input
            placeholder="Search pipeline cards by student, parent, or ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            prefixIcon={<Search className="h-4 w-4 text-slate-400" />}
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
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

          <Select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="w-32"
          >
            <option value="all">All Classes</option>
            <option value="Nursery">Nursery</option>
            <option value="Class 1">Class 1</option>
            <option value="Class 2">Class 2</option>
            <option value="Class 3">Class 3</option>
            <option value="Class 5">Class 5</option>
            <option value="Class 6">Class 6</option>
            <option value="Class 8">Class 8</option>
            <option value="Class 10">Class 10</option>
          </Select>
        </div>
      </div>

      {/* 9-Column Kanban Board (Horizontally scrollable) */}
      <div className="overflow-x-auto pb-4">
        <div className="flex gap-3.5 min-w-max pb-2">
          {PIPELINE_STAGES.map((col) => {
            const colCards = filteredCards.filter((c) => c.stage === col.id);

            return (
              <div
                key={col.id}
                className="w-72 rounded-2xl bg-slate-100/70 border border-slate-200/70 p-3 flex flex-col max-h-[75vh]"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-2.5 mb-2 border-b border-slate-200/60">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-800">
                      {col.title}
                    </span>
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${col.badgeColor}`}
                    >
                      {colCards.length}
                    </span>
                  </div>
                </div>

                {/* Cards Container */}
                <div className="space-y-2.5 overflow-y-auto flex-1 pr-1">
                  {colCards.length === 0 ? (
                    <div className="py-8 text-center text-[11px] text-slate-400 border border-dashed border-slate-200 rounded-xl bg-white/40">
                      No applicants in this stage
                    </div>
                  ) : (
                    colCards.map((card) => (
                      <div
                        key={card.id}
                        onClick={() => setSelectedCard(card)}
                        className="p-3 rounded-xl border border-slate-200/90 bg-white shadow-xs hover:border-[#00BFA6] hover:shadow-md transition-all cursor-pointer group"
                      >
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="font-mono font-bold text-[#2563EB]">
                            {card.referenceNumber}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded-full font-bold ${
                              card.priority === "High"
                                ? "bg-rose-50 text-rose-600 border border-rose-200"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {card.priority}
                          </span>
                        </div>

                        <h4 className="text-xs font-bold text-slate-900 mt-1.5 group-hover:text-[#2563EB] transition-colors">
                          {card.studentName}
                        </h4>

                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {card.parentName} • {card.interestedClass}
                        </p>

                        {card.amount && (
                          <p className="mt-1.5 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md inline-block">
                            {card.amount}
                          </p>
                        )}

                        <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                          <span className="truncate max-w-[120px]">
                            {card.counsellor}
                          </span>
                          <span>{card.daysInStage}d in stage</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detail Slide-over Drawer for Selected Card */}
      {selectedCard && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex justify-end"
        >
          {/* Backdrop */}
          <div
            onClick={() => setSelectedCard(null)}
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs transition-opacity animate-in fade-in"
          />

          {/* Drawer Panel */}
          <div className="relative z-10 w-full max-w-md bg-white shadow-2xl border-l border-slate-100 flex flex-col justify-between animate-in slide-in-from-right duration-200">
            {/* Header */}
            <div className="p-5 border-b border-slate-100 flex items-start justify-between bg-slate-50/60">
              <div>
                <span className="font-mono text-xs font-bold text-[#2563EB]">
                  {selectedCard.referenceNumber}
                </span>
                <h3 className="text-base font-extrabold text-slate-900 mt-0.5">
                  {selectedCard.studentName}
                </h3>
                <p className="text-xs text-slate-500">
                  Target: {selectedCard.interestedClass} • Source: {selectedCard.source}
                </p>
              </div>

              <button
                onClick={() => setSelectedCard(null)}
                className="p-1 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 flex-1 overflow-y-auto space-y-4 text-xs">
              {/* Stage Transition Control */}
              <div className="p-3.5 rounded-2xl bg-teal-50/60 border border-teal-200/60 space-y-2">
                <label className="block text-xs font-bold text-teal-950">
                  Current Stage Progression
                </label>
                <Select
                  value={selectedCard.stage}
                  onChange={(e) =>
                    handleMoveStage(selectedCard.id, e.target.value as PipelineStage)
                  }
                >
                  {PIPELINE_STAGES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title}
                    </option>
                  ))}
                </Select>
                <p className="text-[10.5px] text-teal-800">
                  Selecting a new stage updates the applicant&apos;s position on the Kanban board.
                </p>
              </div>

              {/* Applicant Profile */}
              <div className="space-y-2 border-b border-slate-100 pb-4">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Contact Information
                </h4>
                <div className="divide-y divide-slate-100 text-slate-700">
                  <div className="py-1.5 flex justify-between">
                    <span className="text-slate-400">Parent Name:</span>
                    <span className="font-semibold">{selectedCard.parentName}</span>
                  </div>
                  <div className="py-1.5 flex justify-between">
                    <span className="text-slate-400">Phone:</span>
                    <span className="font-mono font-bold text-[#2563EB]">
                      {selectedCard.contactNumber}
                    </span>
                  </div>
                  <div className="py-1.5 flex justify-between">
                    <span className="text-slate-400">Counsellor:</span>
                    <span className="font-semibold">{selectedCard.counsellor}</span>
                  </div>
                  <div className="py-1.5 flex justify-between">
                    <span className="text-slate-400">Time in Current Stage:</span>
                    <span className="font-semibold">{selectedCard.daysInStage} days</span>
                  </div>
                  <div className="pt-1.5 flex justify-between">
                    <span className="text-slate-400">Last Activity:</span>
                    <span className="font-semibold">{selectedCard.lastActivity}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="p-4 border-t border-slate-100 bg-slate-50/60 flex items-center justify-between gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedCard(null)}
              >
                Close Drawer
              </Button>
              <Link href={`/admissions/enquiries`}>
                <Button
                  variant="teal"
                  size="sm"
                  icon={<ExternalLink className="h-4 w-4" />}
                >
                  Open Record
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
