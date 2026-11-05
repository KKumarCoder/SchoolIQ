"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Users,
  Filter,
  CheckCircle2,
  ArrowRight,
  RotateCcw,
  Printer,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Modal } from "@/components/ui/Modal";
import { ErpQuickNav } from "@/components/common/ErpQuickNav";

interface StudentSectionCandidate {
  id: string;
  rollNo: string;
  admNo: string;
  name: string;
  fatherName: string;
  currentSection: string;
  targetSection: string;
  newRollNo: string;
  selected: boolean;
}

const INITIAL_CANDIDATES: StudentSectionCandidate[] = [
  {
    id: "s1",
    rollNo: "01",
    admNo: "ADM-2026-0012",
    name: "Aaditya Singhania",
    fatherName: "Deepak Singhania",
    currentSection: "A",
    targetSection: "B",
    newRollNo: "21",
    selected: true,
  },
  {
    id: "s2",
    rollNo: "04",
    admNo: "ADM-2026-0042",
    name: "Aarav Sharma",
    fatherName: "Rajesh Sharma",
    currentSection: "A",
    targetSection: "B",
    newRollNo: "22",
    selected: true,
  },
  {
    id: "s3",
    rollNo: "08",
    admNo: "ADM-2026-0055",
    name: "Devansh Rathore",
    fatherName: "Kunal Rathore",
    currentSection: "A",
    targetSection: "B",
    newRollNo: "23",
    selected: false,
  },
  {
    id: "s4",
    rollNo: "12",
    admNo: "ADM-2026-0071",
    name: "Ishanvi Goyal",
    fatherName: "Pawan Goyal",
    currentSection: "A",
    targetSection: "B",
    newRollNo: "24",
    selected: false,
  },
  {
    id: "s5",
    rollNo: "15",
    admNo: "ADM-2026-0089",
    name: "Kabir Malhotra",
    fatherName: "Sanjay Malhotra",
    currentSection: "A",
    targetSection: "B",
    newRollNo: "25",
    selected: false,
  },
];

export const ChangeSectionFormView: React.FC = () => {
  const [oldClass, setOldClass] = useState("Class 4");
  const [newClass, setNewClass] = useState("Class 4");
  const [newSection, setNewSection] = useState("Section B");
  const [autoReRoll, setAutoReRoll] = useState(true);

  // Student candidates
  const [students, setStudents] = useState<StudentSectionCandidate[]>(INITIAL_CANDIDATES);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [transferredCount, setTransferredCount] = useState(0);

  const selectedCount = useMemo(() => {
    return students.filter((s) => s.selected).length;
  }, [students]);

  const allSelected = students.length > 0 && selectedCount === students.length;

  const toggleSelectAll = () => {
    setStudents((prev) =>
      prev.map((s) => ({ ...s, selected: !allSelected }))
    );
  };

  const toggleStudent = (id: string) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === id ? { ...s, selected: !s.selected } : s))
    );
  };

  const handleApplyFilter = () => {
    setStudents((prev) =>
      prev.map((s) => ({
        ...s,
        targetSection: newSection.replace("Section ", ""),
      }))
    );
  };

  const handleProcessTransfer = () => {
    if (selectedCount === 0) {
      alert("Please select at least one student to update section.");
      return;
    }
    setTransferredCount(selectedCount);
    setShowSuccessModal(true);
  };

  return (
    <div className="space-y-3 pb-12 font-sans select-none" suppressHydrationWarning>
      {/* 1. TOP QUICK ACTION PILL BAR */}
      <ErpQuickNav activeModule="change-section" />

      {/* 2. TOP FILTER STRIP (Matching user's ERP image) */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-xs space-y-3" suppressHydrationWarning>
        {/* Breadcrumb info bar */}
        <div className="flex flex-wrap items-center justify-between text-xs text-slate-600 pb-2 border-b border-slate-100 font-medium">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-900">Change Section Module</span>
            <span>|</span>
            <span>School: Shree Ram Public School Kanhra</span>
            <span>|</span>
            <span>Academic Session: 2026-2027</span>
          </div>
          <StatusBadge variant="teal" size="sm">
            Permanent Identity Maintained
          </StatusBadge>
        </div>

        {/* Filter Controls Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 text-xs items-end">
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Old Class (Source)
            </label>
            <select
              value={oldClass}
              onChange={(e) => setOldClass(e.target.value)}
              className="w-full h-8 px-2 rounded-md border border-slate-300 text-slate-900 font-semibold focus:outline-hidden"
            >
              <option>Class 1</option>
              <option>Class 2</option>
              <option>Class 3</option>
              <option>Class 4</option>
              <option>Class 5</option>
              <option>Class 6</option>
              <option>Class 7</option>
              <option>Class 8</option>
              <option>Class 9</option>
              <option>Class 10</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              New Class (Target)
            </label>
            <select
              value={newClass}
              onChange={(e) => setNewClass(e.target.value)}
              className="w-full h-8 px-2 rounded-md border border-slate-300 text-slate-900 font-semibold focus:outline-hidden"
            >
              <option>Class 1</option>
              <option>Class 2</option>
              <option>Class 3</option>
              <option>Class 4</option>
              <option>Class 5</option>
              <option>Class 6</option>
              <option>Class 7</option>
              <option>Class 8</option>
              <option>Class 9</option>
              <option>Class 10</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              New Section (Target)
            </label>
            <select
              value={newSection}
              onChange={(e) => setNewSection(e.target.value)}
              className="w-full h-8 px-2 rounded-md border border-slate-300 text-slate-900 font-bold focus:outline-hidden"
            >
              <option>Section A</option>
              <option>Section B</option>
              <option>Section C</option>
              <option>Section D</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              onClick={handleApplyFilter}
              leftIcon={<Filter className="h-3.5 w-3.5" />}
              className="bg-[#0288D1] hover:bg-[#0277BD] text-white font-bold h-8 px-4"
            >
              Filter
            </Button>

            <Link
              href="/academics/students"
              className="h-8 px-4 rounded-md bg-[#D32F2F] hover:bg-[#C62828] text-white font-bold text-xs transition-colors flex items-center justify-center cursor-pointer select-none"
            >
              Close
            </Link>
          </div>
        </div>
      </div>

      {/* 3. STUDENT BATCH SECTION TRANSFER TABLE */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#00897B]" />
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Enrolled Students ({oldClass})
            </span>
            <span className="text-xs text-slate-500">
              — {selectedCount} of {students.length} students selected for section change
            </span>
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={autoReRoll}
              onChange={(e) => setAutoReRoll(e.target.checked)}
              className="rounded-xs text-teal-600 focus:ring-0"
            />
            <span>Auto re-number roll numbers in target section</span>
          </label>
        </div>

        {/* Student Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-600">
                <th className="py-2.5 px-3">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleSelectAll}
                    className="rounded-xs text-teal-600 focus:ring-0 cursor-pointer"
                  />
                </th>
                <th className="py-2.5 px-3">Roll No</th>
                <th className="py-2.5 px-3">Permanent Adm No</th>
                <th className="py-2.5 px-3">Student Full Name</th>
                <th className="py-2.5 px-3">Father&apos;s Name</th>
                <th className="py-2.5 px-3 text-center">Current Section</th>
                <th className="py-2.5 px-3 text-center">New Section</th>
                <th className="py-2.5 px-3 text-center">New Roll No</th>
                <th className="py-2.5 px-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.map((stu) => (
                <tr
                  key={stu.id}
                  className={`hover:bg-teal-50/40 transition-colors ${
                    stu.selected ? "bg-teal-50/20" : "bg-white"
                  }`}
                >
                  <td className="py-2 px-3">
                    <input
                      type="checkbox"
                      checked={stu.selected}
                      onChange={() => toggleStudent(stu.id)}
                      className="rounded-xs text-teal-600 focus:ring-0 cursor-pointer"
                    />
                  </td>
                  <td className="py-2 px-3 font-mono font-medium text-slate-500">
                    {stu.rollNo}
                  </td>
                  <td className="py-2 px-3 font-mono font-bold text-teal-800">
                    {stu.admNo}
                  </td>
                  <td className="py-2 px-3 font-bold text-slate-900">
                    {stu.name}
                  </td>
                  <td className="py-2 px-3 text-slate-600">
                    {stu.fatherName}
                  </td>
                  <td className="py-2 px-3 text-center">
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 font-bold text-slate-700 text-xs">
                      Section {stu.currentSection}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-center">
                    <div className="inline-flex items-center gap-1 font-bold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-md border border-teal-200">
                      <ArrowRight className="h-3 w-3" />
                      <span>{stu.targetSection}</span>
                    </div>
                  </td>
                  <td className="py-2 px-3 text-center font-mono font-bold text-slate-800">
                    {stu.newRollNo}
                  </td>
                  <td className="py-2 px-3 text-right">
                    <StatusBadge variant={stu.selected ? "teal" : "neutral"} size="sm">
                      {stu.selected ? "Ready to Move" : "Unchanged"}
                    </StatusBadge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Action Button Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div className="text-xs text-slate-500">
            Selected students will retain their permanent admission number; only their current section record is versioned.
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setStudents(INITIAL_CANDIDATES)}
              leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
            >
              Reset
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={handleProcessTransfer}
              leftIcon={<CheckCircle2 className="h-4 w-4" />}
              className="bg-[#00897B] hover:bg-[#00796B] border-none text-white font-bold"
            >
              Update Section for {selectedCount} Students
            </Button>
          </div>
        </div>
      </div>

      {/* SUCCESS CONFIRMATION MODAL */}
      <Modal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        title="Section Transfer Completed"
        size="md"
      >
        <div className="space-y-4 py-2 text-xs">
          <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-200 flex items-center gap-3">
            <CheckCircle2 className="h-7 w-7 text-emerald-600 shrink-0" />
            <div>
              <h4 className="font-bold text-sm">Batch Section Update Successful</h4>
              <p className="text-xs text-emerald-700">
                {transferredCount} students have been transferred to {oldClass} - {newSection}.
              </p>
            </div>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl space-y-2 border">
            <div className="flex justify-between">
              <span className="text-slate-500">Class:</span>
              <span className="font-bold text-slate-900">{oldClass}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">New Target Section:</span>
              <span className="font-bold text-teal-700">{newSection}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Roll Re-numbering:</span>
              <span className="font-semibold text-slate-800">
                {autoReRoll ? "Sequential Roll Nos Assigned" : "Retained"}
              </span>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setShowSuccessModal(false);
                window.print();
              }}
              leftIcon={<Printer className="h-4 w-4" />}
            >
              Print Section List
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setShowSuccessModal(false)}
            >
              Done
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
