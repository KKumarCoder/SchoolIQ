"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Building2,
  Plus,
  DoorOpen,
  Search,
  Eye,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { AcademicsNav } from "@/components/academics/AcademicsNav";
import { MOCK_CLASSES } from "@/data/academics/mockData";
import { MOCK_EMPLOYEES } from "@/data/staff/mockData";
import { MOCK_STUDENTS } from "@/data/students/mockData";
import { SchoolClass, AcademicSection } from "@/types/academics";

export const ClassesSectionsView: React.FC = () => {
  const [classes, setClasses] = useState<SchoolClass[]>(MOCK_CLASSES);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("all");

  // Section Roster Drawer / Modal
  const [activeSectionRoster, setActiveSectionRoster] = useState<AcademicSection | null>(null);

  // Create Section Modal State
  const [isSectionModalOpen, setIsSectionModalOpen] = useState(false);
  const [sectionForm, setSectionForm] = useState({
    classId: "cls-10",
    name: "D",
    classTeacherId: "EMP-0101",
    roomNumber: "Room 104",
    capacity: 40,
  });

  const filteredClasses = classes.filter((cls) => {
    const matchesSearch =
      cls.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cls.sections.some(
        (s) =>
          s.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.classTeacherName.toLowerCase().includes(searchQuery.toLowerCase())
      );
    const matchesLevel = selectedLevel === "all" || cls.level === selectedLevel;
    return matchesSearch && matchesLevel;
  });

  const handleCreateSection = () => {
    const teacher = MOCK_EMPLOYEES.find((e) => e.id === sectionForm.classTeacherId) || MOCK_EMPLOYEES[0];
    const targetClass = classes.find((c) => c.id === sectionForm.classId) || classes[0];
    if (!targetClass) return;

    const newSec: AcademicSection = {
      id: `sec-${sectionForm.classId}-${sectionForm.name.toLowerCase()}-${Date.now()}`,
      classId: sectionForm.classId,
      name: sectionForm.name,
      fullName: `${targetClass.name} - Section ${sectionForm.name}`,
      classTeacherId: teacher?.id || "UNASSIGNED",
      classTeacherName: teacher?.fullName || "Unassigned",
      classTeacherAvatar: teacher?.avatarUrl,
      roomNumber: sectionForm.roomNumber,
      capacity: Number(sectionForm.capacity) || 40,
      enrolledStudentsCount: 0,
      academicSession: "2026-2027",
    };

    setClasses((prev) =>
      prev.map((c) =>
        c.id === sectionForm.classId
          ? {
              ...c,
              sections: [...c.sections, newSec],
              totalCapacity: c.totalCapacity + newSec.capacity,
            }
          : c
      )
    );

    setIsSectionModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Classes & Academic Sections"
        subtitle="Manage grade tiers, classroom capacities, section rosters, and assign class teacher mentors from Staff & HR."
        badge={
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold">
            <Building2 className="h-3.5 w-3.5" /> 38 Sections Enrolled (Session 2026-27)
          </span>
        }
        actions={
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsSectionModalOpen(true)}
            leftIcon={<Plus className="h-4 w-4" />}
          >
            Create New Section
          </Button>
        }
      />

      <AcademicsNav />

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="relative">
            <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by class name, section, or teacher..."
              className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 w-64"
            />
          </div>

          <select
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
            className="py-1.5 px-3 text-xs rounded-lg border border-slate-200 bg-white"
          >
            <option value="all">All Academic Levels</option>
            <option value="Senior Secondary">Senior Secondary (XI - XII)</option>
            <option value="Secondary">Secondary (IX - X)</option>
            <option value="Middle">Middle (VI - VIII)</option>
            <option value="Primary">Primary (I - V)</option>
            <option value="Pre-Primary">Pre-Primary (Nursery, KG)</option>
          </select>
        </div>

        <div className="text-xs text-slate-500 font-medium">
          Showing <strong>{filteredClasses.length}</strong> grades
        </div>
      </div>

      {/* Classes and Sections Cards */}
      <div className="space-y-6">
        {filteredClasses.map((cls) => (
          <Card key={cls.id} className="shadow-2xs border-slate-200 overflow-hidden">
            <CardHeader className="bg-slate-50/70 border-b pb-3">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-100 text-electric-blue font-bold flex items-center justify-center text-sm font-mono">
                    {cls.code}
                  </div>
                  <div>
                    <CardTitle className="text-base font-bold text-deep-navy flex items-center gap-2">
                      {cls.name}
                      {cls.stream && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                          {cls.stream}
                        </span>
                      )}
                    </CardTitle>
                    <span className="text-xs text-slate-400">
                      Level: <strong className="text-slate-600">{cls.level}</strong> • {cls.sections.length} Sections Active
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs">
                  <div>
                    <span className="text-slate-400">Enrolled: </span>
                    <strong className="text-deep-navy">{cls.totalEnrolled}</strong> / {cls.totalCapacity}
                  </div>
                  <div className="w-24 bg-slate-200 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-emerald-500 h-2 rounded-full"
                      style={{ width: `${Math.round((cls.totalEnrolled / cls.totalCapacity) * 100)}%` }}
                    />
                  </div>
                  <span className="text-emerald-600 font-bold">
                    {Math.round((cls.totalEnrolled / cls.totalCapacity) * 100)}%
                  </span>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {cls.sections.map((sec) => (
                  <div
                    key={sec.id}
                    className="p-3.5 rounded-xl border border-slate-200 bg-white hover:border-blue-200 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-deep-navy text-xs">{sec.fullName}</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                          Sec {sec.name}
                        </span>
                      </div>

                      {/* Class Teacher */}
                      <div className="mt-3 p-2.5 rounded-lg bg-slate-50 border border-slate-200/80 flex items-center gap-2.5">
                        {sec.classTeacherAvatar ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={sec.classTeacherAvatar}
                            alt={sec.classTeacherName}
                            className="w-8 h-8 rounded-full object-cover border border-slate-200"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">
                            {sec.classTeacherName.charAt(0)}
                          </div>
                        )}
                        <div>
                          <div className="text-[10px] text-slate-400 font-medium">Class Teacher Mentor</div>
                          <div className="font-bold text-deep-navy text-xs">{sec.classTeacherName}</div>
                        </div>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between text-xs text-slate-600">
                        <span className="flex items-center gap-1 text-[11px] text-slate-500">
                          <DoorOpen className="h-3.5 w-3.5 text-slate-400" />
                          {sec.roomNumber}
                        </span>
                        <span className="font-semibold text-[11px] text-slate-700">
                          Capacity: {sec.enrolledStudentsCount} / {sec.capacity}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 text-[11px]"
                        onClick={() => setActiveSectionRoster(sec)}
                        leftIcon={<Eye className="h-3 w-3" />}
                      >
                        Student List ({sec.enrolledStudentsCount})
                      </Button>

                      <Button
                        href={`/academics/timetable?class=${cls.code}&section=${sec.name}`}
                        variant="secondary"
                        size="sm"
                        className="h-7 text-[11px]"
                      >
                        Timetable
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Student List by Section Drawer / Modal */}
      {activeSectionRoster && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-bold text-deep-navy text-base">
                  {activeSectionRoster.fullName} — Enrolled Student Roster
                </h3>
                <span className="text-xs text-slate-400">
                  Class Teacher: <strong>{activeSectionRoster.classTeacherName}</strong> • {activeSectionRoster.roomNumber}
                </span>
              </div>
              <button onClick={() => setActiveSectionRoster(null)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <div className="max-h-80 overflow-y-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b text-slate-500 font-semibold uppercase text-[10px]">
                    <th className="py-2.5 px-3">Roll</th>
                    <th className="py-2.5 px-3">Student Name</th>
                    <th className="py-2.5 px-3">Admission ID</th>
                    <th className="py-2.5 px-3">Gender</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Profile</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {MOCK_STUDENTS.slice(0, 6).map((stu, idx) => (
                    <tr key={stu.id} className="hover:bg-slate-50/60">
                      <td className="py-2 px-3 font-mono font-bold text-slate-600">
                        {String(idx + 1).padStart(2, "0")}
                      </td>
                      <td className="py-2 px-3 font-bold text-deep-navy">{stu.fullName}</td>
                      <td className="py-2 px-3 font-mono text-slate-500">{stu.admissionNumber}</td>
                      <td className="py-2 px-3 text-slate-600">{stu.gender}</td>
                      <td className="py-2 px-3">
                        <StatusBadge status="success" label="Active (SIS)" />
                      </td>
                      <td className="py-2 px-3 text-right">
                        <Link
                          href={`/academics/students/${stu.id}`}
                          className="text-electric-blue hover:underline font-semibold"
                        >
                          View SIS
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pt-2 flex items-center justify-between border-t text-xs">
              <span className="text-slate-400">Showing synced verified student records from SIS</span>
              <Button variant="primary" size="sm" onClick={() => setActiveSectionRoster(null)}>
                Close Roster
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Create Section Modal */}
      {isSectionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-deep-navy text-base">Create Section</h3>
              <button onClick={() => setIsSectionModalOpen(false)} className="text-slate-400">✕</button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Select Grade / Class *</label>
                <select
                  value={sectionForm.classId}
                  onChange={(e) => setSectionForm({ ...sectionForm, classId: e.target.value })}
                  className="w-full p-2.5 rounded-lg border border-slate-200 bg-white"
                >
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.level})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Section Identifier *</label>
                  <input
                    type="text"
                    value={sectionForm.name}
                    onChange={(e) => setSectionForm({ ...sectionForm, name: e.target.value.toUpperCase() })}
                    placeholder="e.g. D"
                    className="w-full p-2 rounded-lg border border-slate-200 uppercase font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Max Student Capacity</label>
                  <input
                    type="number"
                    value={sectionForm.capacity}
                    onChange={(e) => setSectionForm({ ...sectionForm, capacity: Number(e.target.value) })}
                    className="w-full p-2 rounded-lg border border-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Class Teacher Mentor (Staff & HR) *</label>
                <select
                  value={sectionForm.classTeacherId}
                  onChange={(e) => setSectionForm({ ...sectionForm, classTeacherId: e.target.value })}
                  className="w-full p-2.5 rounded-lg border border-slate-200 bg-white"
                >
                  {MOCK_EMPLOYEES.filter((e) => e.category === "Teaching").map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.fullName} ({t.id} — {t.designation})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Classroom / Room Number</label>
                <input
                  type="text"
                  value={sectionForm.roomNumber}
                  onChange={(e) => setSectionForm({ ...sectionForm, roomNumber: e.target.value })}
                  placeholder="e.g. Block A Room 207"
                  className="w-full p-2 rounded-lg border border-slate-200"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setIsSectionModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" onClick={handleCreateSection}>
                Create Section
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

