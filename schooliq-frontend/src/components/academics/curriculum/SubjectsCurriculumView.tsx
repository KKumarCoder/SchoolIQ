"use client";

import React, { useState } from "react";
import {
  BookOpen,
  Plus,
  Search,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { AcademicsNav } from "@/components/academics/AcademicsNav";
import { MOCK_SUBJECTS } from "@/data/academics/mockData";
import { AcademicSubject, CurriculumChapter } from "@/types/academics";

export const SubjectsCurriculumView: React.FC = () => {
  const [subjects, setSubjects] = useState<AcademicSubject[]>(MOCK_SUBJECTS);
  const [selectedSubjectId, setSelectedSubjectId] = useState(subjects[0]?.id || "sub-phy");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("all");

  // Add Chapter Modal
  const [isChapterModalOpen, setIsChapterModalOpen] = useState(false);
  const [chapterForm, setChapterForm] = useState({
    title: "",
    hours: 10,
    topics: "",
  });

  const selectedSubject =
    subjects.find((s) => s.id === selectedSubjectId) ?? subjects[0] ?? null;

  const filteredSubjects = subjects.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.headTeacherName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = selectedType === "all" || s.type === selectedType;
    return matchesSearch && matchesType;
  });

  const handleAddChapter = () => {
    if (!chapterForm.title || !selectedSubject) return;

    const newCh: CurriculumChapter = {
      id: `ch-${Date.now()}`,
      chapterNumber: (selectedSubject.chapters?.length || 0) + 1,
      title: chapterForm.title,
      description: `Syllabus unit: ${chapterForm.title}`,
      allocatedHours: Number(chapterForm.hours) || 10,
      completedHours: 0,
      status: "Upcoming",
      keyTopics: chapterForm.topics
        ? chapterForm.topics.split(",").map((t) => t.trim())
        : ["Fundamentals", "Applications"],
    };

    setSubjects((prev) =>
      prev.map((s) =>
        s.id === selectedSubject.id
          ? {
              ...s,
              chapters: [...(s.chapters || []), newCh],
              totalChapters: s.totalChapters + 1,
            }
          : s
      )
    );

    setIsChapterModalOpen(false);
    setChapterForm({ title: "", hours: 10, topics: "" });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Subjects & Curriculum Management"
        subtitle="Manage academic disciplines, syllabus completion milestones, chapter hour allocations, and assigned subject faculty."
        badge={
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
            <BookOpen className="h-3.5 w-3.5" /> 28 CBSE Curriculum Subjects Active
          </span>
        }
        actions={
          <Button
            variant="primary"
            size="sm"
            disabled={!selectedSubject}
            onClick={() => setIsChapterModalOpen(true)}
            leftIcon={<Plus className="h-4 w-4" />}
          >
            Add Syllabus Chapter
          </Button>
        }
      />

      <AcademicsNav />

      {/* Main Grid: Left side subject selector, Right side chapter details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Subject Directory Listing */}
        <div className="space-y-4">
          <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs space-y-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search subject or code..."
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200"
              />
            </div>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full py-1.5 px-2.5 text-xs rounded-lg border border-slate-200 bg-white"
            >
              <option value="all">All Subject Types</option>
              <option value="Core">Core</option>
              <option value="Practical / Lab">Practical / Lab</option>
              <option value="Co-Curricular">Co-Curricular</option>
            </select>
          </div>

          <div className="space-y-2.5 max-h-[640px] overflow-y-auto pr-1">
            {filteredSubjects.map((sub) => {
              const isSelected = sub.id === selectedSubject?.id;

              return (
                <div
                  key={sub.id}
                  onClick={() => setSelectedSubjectId(sub.id)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? "bg-blue-50/70 border-electric-blue shadow-xs ring-1 ring-blue-300"
                      : "bg-white border-slate-200 hover:border-blue-200"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-deep-navy text-xs">{sub.name}</span>
                      </div>
                      <div className="text-[10px] font-mono font-bold text-slate-400 mt-0.5">
                        {sub.code} • {sub.type}
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                      {sub.weeklyPeriodsRequired} P/Wk
                    </span>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500">
                    <span>Mentor: <strong className="text-slate-700">{sub.headTeacherName}</strong></span>
                    <span className="font-bold text-emerald-600">{sub.syllabusProgressPercentage}%</span>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full bg-slate-100 rounded-full h-1.5 mt-1.5 overflow-hidden">
                    <div
                      className="bg-emerald-500 h-1.5 rounded-full"
                      style={{ width: `${sub.syllabusProgressPercentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Detailed Syllabus & Chapter Tracker (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          {!selectedSubject ? (
            <Card className="shadow-2xs border-slate-200">
              <CardContent className="p-10 text-center space-y-2">
                <BookOpen className="h-8 w-8 text-slate-300 mx-auto" />
                <h3 className="text-sm font-bold text-deep-navy">
                  No Curriculum Subjects Configured Yet
                </h3>
                <p className="text-xs text-slate-500">
                  Add subjects in Academics or Examinations to configure chapter milestones and faculty allocations.
                </p>
              </CardContent>
            </Card>
          ) : (
          <Card className="shadow-2xs border-slate-200">
            <CardHeader className="pb-3 border-b bg-slate-50/50">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-lg font-bold text-deep-navy">
                      {selectedSubject.name}
                    </CardTitle>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-blue-50 text-blue-700 border border-blue-200">
                      {selectedSubject.code}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Lead Faculty Mentor: <strong>{selectedSubject.headTeacherName}</strong> (Staff & HR verified)
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-emerald-600">
                    {selectedSubject.syllabusProgressPercentage}%
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {selectedSubject.completedChapters} of {selectedSubject.totalChapters} Chapters Completed
                  </div>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-4 space-y-4 text-xs">
              {/* Theory vs Practical split */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-2.5 rounded-lg bg-slate-50 border text-slate-600">
                  <div className="text-[10px] text-slate-400">Theory Marks</div>
                  <div className="font-bold text-deep-navy text-sm mt-0.5">{selectedSubject.maxTheoryMarks} Marks</div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 border text-slate-600">
                  <div className="text-[10px] text-slate-400">Practical / Internal</div>
                  <div className="font-bold text-deep-navy text-sm mt-0.5">{selectedSubject.maxPracticalMarks} Marks</div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 border text-slate-600">
                  <div className="text-[10px] text-slate-400">Weekly Teaching Load</div>
                  <div className="font-bold text-deep-navy text-sm mt-0.5">{selectedSubject.weeklyPeriodsRequired} Periods/Wk</div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 border text-slate-600">
                  <div className="text-[10px] text-slate-400">Assigned Classes</div>
                  <div className="font-bold text-deep-navy text-sm mt-0.5">{selectedSubject.classes.join(", ")}</div>
                </div>
              </div>

              {/* Chapters Syllabus List */}
              <div className="pt-2">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-bold text-deep-navy text-sm">
                    Curriculum Chapter & Unit Breakdown
                  </h4>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 text-[11px]"
                    onClick={() => setIsChapterModalOpen(true)}
                    leftIcon={<Plus className="h-3 w-3" />}
                  >
                    Add Chapter
                  </Button>
                </div>

                <div className="space-y-3">
                  {(selectedSubject.chapters || []).map((ch) => (
                    <div
                      key={ch.id}
                      className="p-3.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-all space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <span className="w-6 h-6 rounded-md bg-slate-100 text-slate-700 font-bold font-mono flex items-center justify-center text-xs">
                            {ch.chapterNumber}
                          </span>
                          <div>
                            <div className="font-bold text-deep-navy text-xs">{ch.title}</div>
                            <div className="text-[11px] text-slate-500">{ch.description}</div>
                          </div>
                        </div>
                        <StatusBadge
                          status={
                            ch.status === "Completed"
                              ? "success"
                              : ch.status === "In Progress"
                              ? "warning"
                              : "neutral"
                          }
                          label={ch.status}
                        />
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {ch.keyTopics.map((topic, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-medium"
                          >
                            • {topic}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] text-slate-500">
                        <span>Instruction Hours: {ch.completedHours} / {ch.allocatedHours} hrs</span>
                        <span className="font-semibold text-slate-700">
                          {Math.round((ch.completedHours / ch.allocatedHours) * 100)}% Complete
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
          )}
        </div>
      </div>

      {/* Add Chapter Modal */}
      {isChapterModalOpen && selectedSubject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-deep-navy text-base">
                Add Chapter — {selectedSubject.name}
              </h3>
              <button onClick={() => setIsChapterModalOpen(false)} className="text-slate-400">✕</button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Chapter Title *</label>
                <input
                  type="text"
                  value={chapterForm.title}
                  onChange={(e) => setChapterForm({ ...chapterForm, title: e.target.value })}
                  placeholder="e.g. Wave Optics and Interference"
                  className="w-full p-2 rounded-lg border border-slate-200"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Allocated Instruction Hours</label>
                <input
                  type="number"
                  value={chapterForm.hours}
                  onChange={(e) => setChapterForm({ ...chapterForm, hours: Number(e.target.value) })}
                  className="w-full p-2 rounded-lg border border-slate-200"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Key Topics (Comma separated)</label>
                <input
                  type="text"
                  value={chapterForm.topics}
                  onChange={(e) => setChapterForm({ ...chapterForm, topics: e.target.value })}
                  placeholder="Huygens Principle, Young Double Slit, Diffraction"
                  className="w-full p-2 rounded-lg border border-slate-200"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setIsChapterModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" onClick={handleAddChapter}>
                Add Chapter
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

