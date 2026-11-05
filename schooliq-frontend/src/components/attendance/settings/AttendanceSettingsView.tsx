"use client";

import React, { useState } from "react";
import {
  Save,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Bell,
  Calendar,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { AttendanceNav } from "@/components/attendance/AttendanceNav";
import { MOCK_ATTENDANCE_SETTINGS } from "@/data/attendance/mockData";
import { AttendanceSettingsConfig } from "@/types/attendance";

export const AttendanceSettingsView: React.FC = () => {
  const [settings, setSettings] = useState<AttendanceSettingsConfig>(MOCK_ATTENDANCE_SETTINGS);
  const [isSaved, setIsSaved] = useState(false);

  const handleDayToggle = (day: string) => {
    setSettings((prev) => {
      const exists = prev.workingDays.includes(day);
      return {
        ...prev,
        workingDays: exists
          ? prev.workingDays.filter((d) => d !== day)
          : [...prev.workingDays, day],
      };
    });
    setIsSaved(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance Rules & Policy Configuration"
        subtitle="Institutional compliance thresholds, biometric sync schedules, late grace periods, and automated notification triggers."
        breadcrumbs={[
          { label: "Attendance", href: "/attendance" },
          { label: "Rules & Settings" },
        ]}
        actions={
          <Button
            variant="primary"
            size="sm"
            onClick={handleSave}
            leftIcon={isSaved ? <CheckCircle2 className="w-4 h-4 text-emerald-300" /> : <Save className="w-4 h-4" />}
          >
            {isSaved ? "Saved Successfully!" : "Save Policy"}
          </Button>
        }
      />

      <AttendanceNav />

      <form onSubmit={handleSave} className="space-y-6">
        {/* Section 1: Statutory & Academic Thresholds */}
        <Card className="border border-slate-200/80 bg-white shadow-xs">
          <CardHeader className="p-4 border-b border-slate-100 flex flex-row items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-blue-600" />
            <CardTitle className="text-sm font-bold text-slate-900">
              Statutory Board & Institutional Thresholds
            </CardTitle>
          </CardHeader>

          <CardContent className="p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center justify-between">
                  <span>Minimum Attendance Requirement (%)</span>
                  <span className="text-blue-600 font-bold">{settings.minimumPercentageThreshold}%</span>
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="50"
                    max="90"
                    value={settings.minimumPercentageThreshold}
                    onChange={(e) => {
                      setSettings({ ...settings, minimumPercentageThreshold: Number(e.target.value) });
                      setIsSaved(false);
                    }}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                  <input
                    type="number"
                    value={settings.minimumPercentageThreshold}
                    onChange={(e) => {
                      setSettings({ ...settings, minimumPercentageThreshold: Number(e.target.value) });
                      setIsSaved(false);
                    }}
                    className="w-16 h-8 text-center text-xs font-bold border border-slate-300 rounded"
                  />
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Standard CBSE Rule 13 mandates 75% for board exam admit card issuance.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Consecutive Absences Alert Trigger (Days)
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={settings.consecutiveDaysAlertTrigger}
                  onChange={(e) => {
                    setSettings({ ...settings, consecutiveDaysAlertTrigger: Number(e.target.value) });
                    setIsSaved(false);
                  }}
                  className="w-full h-8 px-3 border border-slate-300 rounded text-xs text-slate-800"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Generates an escalated warning to the Principal after this many consecutive unexcused days.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section 2: School Timings & Punctuality Windows */}
        <Card className="border border-slate-200/80 bg-white shadow-xs">
          <CardHeader className="p-4 border-b border-slate-100 flex flex-row items-center gap-2">
            <Clock className="w-4 h-4 text-teal-600" />
            <CardTitle className="text-sm font-bold text-slate-900">
              School Timings & Punctuality Windows
            </CardTitle>
          </CardHeader>

          <CardContent className="p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Official School Start Time</label>
                <input
                  type="time"
                  value={settings.schoolStartTime}
                  onChange={(e) => {
                    setSettings({ ...settings, schoolStartTime: e.target.value });
                    setIsSaved(false);
                  }}
                  className="w-full h-8 px-2 border border-slate-300 rounded text-slate-800 text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Late Arrival Grace Period (Minutes)
                </label>
                <input
                  type="number"
                  min="0"
                  max="60"
                  value={settings.lateGracePeriodMinutes}
                  onChange={(e) => {
                    setSettings({ ...settings, lateGracePeriodMinutes: Number(e.target.value) });
                    setIsSaved(false);
                  }}
                  className="w-full h-8 px-2 border border-slate-300 rounded text-slate-800 text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Half-Day Departure Cutoff</label>
                <input
                  type="time"
                  value={settings.halfDayDepartureTime}
                  onChange={(e) => {
                    setSettings({ ...settings, halfDayDepartureTime: e.target.value });
                    setIsSaved(false);
                  }}
                  className="w-full h-8 px-2 border border-slate-300 rounded text-slate-800 text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Daily Roll Call Submission Deadline</label>
                <input
                  type="text"
                  value={settings.dailySubmissionDeadline}
                  onChange={(e) => {
                    setSettings({ ...settings, dailySubmissionDeadline: e.target.value });
                    setIsSaved(false);
                  }}
                  className="w-full h-8 px-2 border border-slate-300 rounded text-slate-800 text-xs"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section 3: Institutional Working Days */}
        <Card className="border border-slate-200/80 bg-white shadow-xs">
          <CardHeader className="p-4 border-b border-slate-100 flex flex-row items-center gap-2">
            <Calendar className="w-4 h-4 text-purple-600" />
            <CardTitle className="text-sm font-bold text-slate-900">
              Institutional Working Days Configuration
            </CardTitle>
          </CardHeader>

          <CardContent className="p-5">
            <div className="flex flex-wrap gap-2.5">
              {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((day) => {
                const isSelected = settings.workingDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => handleDayToggle(day)}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold border transition-all ${
                      isSelected
                        ? "border-blue-600 bg-blue-50 text-blue-700 shadow-xs"
                        : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-500 mt-2">
              Unchecked days are classified as non-instructional days and excluded from absent-day tallies.
            </p>
          </CardContent>
        </Card>

        {/* Section 4: Automated Communications & Audit Controls */}
        <Card className="border border-slate-200/80 bg-white shadow-xs">
          <CardHeader className="p-4 border-b border-slate-100 flex flex-row items-center gap-2">
            <Bell className="w-4 h-4 text-amber-600" />
            <CardTitle className="text-sm font-bold text-slate-900">
              Automated Communications & Governance Rules
            </CardTitle>
          </CardHeader>

          <CardContent className="p-5 space-y-3 text-xs">
            <label className="flex items-start gap-3 cursor-pointer p-3 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors">
              <input
                type="checkbox"
                checked={settings.autoSmsAlertOnAbsence}
                onChange={(e) => {
                  setSettings({ ...settings, autoSmsAlertOnAbsence: e.target.checked });
                  setIsSaved(false);
                }}
                className="rounded text-blue-600 focus:ring-blue-500 h-4 w-4 mt-0.5"
              />
              <div>
                <span className="font-semibold text-slate-900 block">
                  Automatic SMS / WhatsApp Notification to Parents on Absence
                </span>
                <span className="text-slate-500 text-[11px]">
                  Automatically triggers an instant absentee dispatch at 09:45 AM if the student is marked Absent
                  without prior sanctioned leave.
                </span>
              </div>
            </label>

            <label className="flex items-start gap-3 cursor-pointer p-3 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors">
              <input
                type="checkbox"
                checked={settings.requirePrincipalApprovalForCorrections}
                onChange={(e) => {
                  setSettings({
                    ...settings,
                    requirePrincipalApprovalForCorrections: e.target.checked,
                  });
                  setIsSaved(false);
                }}
                className="rounded text-blue-600 focus:ring-blue-500 h-4 w-4 mt-0.5"
              />
              <div>
                <span className="font-semibold text-slate-900 block">
                  Mandate Vice Principal / Principal Approval for Attendance Rectifications
                </span>
                <span className="text-slate-500 text-[11px]">
                  Requires two-tier administrative authorization before modifying historical roll call entries to
                  prevent tampering.
                </span>
              </div>
            </label>
          </CardContent>
        </Card>

        {/* Save Bar */}
        <div className="flex items-center justify-end gap-3 pt-2">
          {isSaved && (
            <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Policy settings updated successfully.
            </span>
          )}
          <Button
            type="submit"
            variant="primary"
            size="md"
            leftIcon={<Save className="w-4 h-4" />}
          >
            Save Configuration Changes
          </Button>
        </div>
      </form>
    </div>
  );
};

