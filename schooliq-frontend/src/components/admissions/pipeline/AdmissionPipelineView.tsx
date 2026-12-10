"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import Link from "next/link";
import { AlertCircle, RefreshCw, Search, ExternalLink, X } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { useToast } from "@/components/ui/Toast";
import { AdmissionsNav } from "@/components/admissions/AdmissionsNav";
import { PipelineCard, PipelineStage } from "@/types/admissions";
import {
  apiFetchCounsellors,
  apiFetchPipelineCards,
  apiUpdatePipelineStage,
  StaffCounsellor,
} from "@/services/admissionsApiService";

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
  const [cards, setCards] = useState<PipelineCard[]>([]);
  const [counsellors, setCounsellors] = useState<StaffCounsellor[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [counsellorFilter, setCounsellorFilter] = useState("all");
  const [classFilter, setClassFilter] = useState("all");
  const [selectedCard, setSelectedCard] = useState<PipelineCard | null>(null);

  const loadPipeline = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    const [pipeRes, staffRes] = await Promise.all([
      apiFetchPipelineCards(),
      apiFetchCounsellors(),
    ]);
    if (!pipeRes.success) {
      setErrorMsg(pipeRes.error || "Failed to load pipeline from backend.");
    } else {
      setCards(pipeRes.data);
    }
    if (staffRes.success) {
      setCounsellors(staffRes.data);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      void loadPipeline();
    });
    return () => cancelAnimationFrame(raf);
  }, [loadPipeline]);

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

  const handleMoveStage = async (cardId: string, newStage: PipelineStage) => {
    const previousCards = cards;
    setCards((prev) =>
      prev.map((card) =>
        card.id === cardId
          ? { ...card, stage: newStage, daysInStage: 0, lastActivity: "Just now" }
          : card
      )
    );
    if (selectedCard && selectedCard.id === cardId) {
      setSelectedCard((prev) => (prev ? { ...prev, stage: newStage } : null));
    }

    const ok = await apiUpdatePipelineStage(cardId, newStage.toUpperCase());
    if (!ok) {
      setCards(previousCards);
      toast.error("Sync Failed", "Could not update stage in database. Reverted.");
      return;
    }

    const targetStageTitle =
      PIPELINE_STAGES.find((s) => s.id === newStage)?.title || newStage;
    toast.success("Pipeline Stage Saved", `Moved to "${targetStageTitle}".`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admission Progression Pipeline"
        subtitle="Live database Kanban progression from enquiry lead to confirmed Student SIS enrollment"
        breadcrumbs={[
          { label: "Admissions CRM", href: "/admissions/overview" },
          { label: "Pipeline Kanban" },
        ]}
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={loadPipeline}
            leftIcon={<RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />}
          >
            Refresh Board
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
          <Button variant="outline" size="sm" onClick={loadPipeline}>
            Retry
          </Button>
        </div>
      )}

      <div className="rounded-2xl bg-white border border-slate-100 p-4 shadow-2xs flex flex-col md:flex-row gap-3">
        <div className="flex-1">
          <Input
            placeholder="Search student, parent or ENQ ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>
        <div className="grid grid-cols-2 gap-3 w-full md:w-auto">
          <Select value={counsellorFilter} onChange={(e) => setCounsellorFilter(e.target.value)}>
            <option value="all">All Counsellors</option>
            {counsellors.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </Select>

          <Select value={classFilter} onChange={(e) => setClassFilter(e.target.value)}>
            <option value="all">All Classes</option>
            <option value="Nursery">Nursery</option>
            <option value="Class 1">Class 1</option>
            <option value="Class 5">Class 5</option>
            <option value="Class 8">Class 8</option>
            <option value="Class 9">Class 9</option>
            <option value="Class 10">Class 10</option>
          </Select>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="flex gap-4 overflow-x-auto pb-4">
        {PIPELINE_STAGES.map((stage) => {
          const stageCards = filteredCards.filter((c) => c.stage === stage.id);
          return (
            <div
              key={stage.id}
              className="w-72 shrink-0 rounded-2xl bg-slate-100/70 border border-slate-200/70 p-3 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-bold text-slate-800">{stage.title}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${stage.badgeColor}`}>
                  {stageCards.length}
                </span>
              </div>

              <div className="space-y-2.5 min-h-[160px]">
                {loading && cards.length === 0 ? (
                  <div className="h-24 rounded-xl bg-white/70 animate-pulse" />
                ) : stageCards.length === 0 ? (
                  <div className="h-24 rounded-xl border border-dashed border-slate-300 flex items-center justify-center text-[11px] text-slate-400">
                    No applicants
                  </div>
                ) : (
                  stageCards.map((card) => (
                    <div
                      key={card.id}
                      onClick={() => setSelectedCard(card)}
                      className="rounded-xl bg-white border border-slate-200/80 p-3 shadow-2xs hover:border-blue-300 cursor-pointer space-y-2 transition-all"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] font-bold text-blue-600">
                          {card.referenceNumber}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold">
                          {card.interestedClass}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-slate-900">{card.studentName}</p>
                      <p className="text-[11px] text-slate-500">
                        Parent: {card.parentName}
                      </p>
                      <div className="pt-1 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                        <span>{card.counsellor}</span>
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

      {/* Stage Detail Drawer */}
      {selectedCard && (
        <div className="fixed inset-y-0 right-0 z-50 w-full max-w-sm bg-white border-l border-slate-200 shadow-2xl p-5 flex flex-col gap-4 overflow-y-auto">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <span className="font-mono text-xs font-bold text-blue-600">
                {selectedCard.referenceNumber}
              </span>
              <h3 className="text-base font-bold text-slate-900">
                {selectedCard.studentName}
              </h3>
            </div>
            <button
              onClick={() => setSelectedCard(null)}
              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-2 text-xs text-slate-600">
            <p>
              <strong>Parent:</strong> {selectedCard.parentName} ({selectedCard.contactNumber})
            </p>
            <p>
              <strong>Applying For:</strong> {selectedCard.interestedClass}
            </p>
            <p>
              <strong>Counsellor:</strong> {selectedCard.counsellor}
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">
              Move Pipeline Stage
            </label>
            <Select
              value={selectedCard.stage}
              onChange={(e) =>
                void handleMoveStage(selectedCard.id, e.target.value as PipelineStage)
              }
            >
              {PIPELINE_STAGES.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.title}
                </option>
              ))}
            </Select>
          </div>

          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            <Link href={`/admissions/enquiries/${selectedCard.id}`}>
              <Button variant="outline" size="sm" className="w-full" icon={<ExternalLink className="h-3.5 w-3.5" />}>
                Open Enquiry Details
              </Button>
            </Link>
            <Link href={`/admissions/applications/new?enquiryId=${selectedCard.id}`}>
              <Button variant="teal" size="sm" className="w-full">
                Convert to Admission Application →
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
