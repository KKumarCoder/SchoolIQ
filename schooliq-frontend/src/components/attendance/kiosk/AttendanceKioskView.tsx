"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ScanLine,
  Camera,
  CheckCircle2,
  Clock,
  ShieldCheck,
  RefreshCw,
  Volume2,
  Wifi,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { AttendanceNav } from "@/components/attendance/AttendanceNav";
import {
  getActiveStudents,
  getHardwarePunchLogs,
  processHardwarePunch,
  PunchResult,
  POSIFLOW_DEVICE_SERIAL,
  REALTIME_DEVICE_SERIAL,
} from "@/services/hardwareAttendanceStore";
import { Student } from "@/types/students";
import { HardwarePunchLog } from "@/types/attendance";

export const AttendanceKioskView: React.FC = () => {
  const searchParams = useSearchParams();
  const autoScanCode = searchParams.get("autoScan");

  // State with lazy initializers
  const [students, setStudents] = useState<Student[]>(() => {
    return typeof window !== "undefined" ? getActiveStudents() : [];
  });
  const [punchLogs, setPunchLogs] = useState<HardwarePunchLog[]>(() => {
    return typeof window !== "undefined" ? getHardwarePunchLogs() : [];
  });
  const [barcodeInput, setBarcodeInput] = useState("");
  const [lastResult, setLastResult] = useState<PunchResult | null>(null);
  const [selectedStudentForFace, setSelectedStudentForFace] = useState<string>(() => {
    if (typeof window !== "undefined") {
      const s = getActiveStudents();
      return s[0]?.admissionNumber || "";
    }
    return "";
  });
  const [currentTime, setCurrentTime] = useState("");
  const [currentDateStr, setCurrentDateStr] = useState("");

  const inputRef = useRef<HTMLInputElement>(null);
  const hasAutoScannedRef = useRef(false);

  // Refresh data callback
  const refreshData = useCallback(() => {
    const s = getActiveStudents();
    const p = getHardwarePunchLogs();
    setStudents(s);
    setPunchLogs(p);
  }, []);

  // 1. Triggered by Posiflow T-6900 QR Scanner
  const handlePosiflowScan = useCallback(
    (codeToScan: string) => {
      const code = codeToScan || barcodeInput;
      if (!code) return;
      const result = processHardwarePunch(code, "POSIFLOW_T6900_QR", {
        gateName: "Main Gate - Posiflow T-6900",
      });
      setLastResult(result);
      setBarcodeInput("");
      refreshData();
    },
    [barcodeInput, refreshData]
  );

  // 2. Triggered by Realtime Pro 304 Mini Face Simulation
  const handleRealtimeFaceScan = useCallback(() => {
    if (!selectedStudentForFace) return;
    const result = processHardwarePunch(selectedStudentForFace, "REALTIME_304MINI_FACE", {
      confidenceScore: 99.4,
      gateName: "Academic Block - Realtime Pro 304 Mini",
    });
    setLastResult(result);
    refreshData();
  }, [selectedStudentForFace, refreshData]);

  // Event Listeners
  useEffect(() => {
    window.addEventListener("schooliq_attendance_punched", refreshData);
    window.addEventListener("schooliq_students_updated", refreshData);
    return () => {
      window.removeEventListener("schooliq_attendance_punched", refreshData);
      window.removeEventListener("schooliq_students_updated", refreshData);
    };
  }, [refreshData]);

  // Clock ticker
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        })
      );
      setCurrentDateStr(
        now.toLocaleDateString("en-IN", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Handle Posiflow T-6900 USB Hardware Keystroke Listening
  useEffect(() => {
    let buffer = "";
    let lastKeyTime = Date.now();

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target && target.tagName === "INPUT" && target !== inputRef.current) {
        return;
      }

      const now = Date.now();
      if (now - lastKeyTime > 120) {
        buffer = "";
      }
      lastKeyTime = now;

      if (e.key === "Enter") {
        if (buffer.trim().length >= 3) {
          e.preventDefault();
          const scanned = buffer.trim();
          buffer = "";
          handlePosiflowScan(scanned);
        }
      } else if (e.key.length === 1) {
        buffer += e.key;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handlePosiflowScan]);

  // Handle autoScan query parameter
  useEffect(() => {
    if (autoScanCode && !hasAutoScannedRef.current && students.length > 0) {
      hasAutoScannedRef.current = true;
      handlePosiflowScan(autoScanCode);
    }
  }, [autoScanCode, students, handlePosiflowScan]);

  // Stats computation
  const todayStr = new Date().toISOString().split("T")[0];
  const todayPunches = punchLogs.filter((p) => p.date === todayStr);
  const presentCount = new Set(todayPunches.map((p) => p.studentId)).size;
  const totalStudents = students.length || 1420;
  const absentCount = Math.max(0, totalStudents - presentCount);
  const rate = ((presentCount / totalStudents) * 100).toFixed(1);

  return (
    <div className="space-y-6">
      {/* Sub-Navigation */}
      <AttendanceNav />

      {/* Live Hardware Telemetry Banner */}
      <div className="bg-[#081B4B] rounded-2xl p-4 sm:p-5 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-blue-900/50">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-teal-400/20 text-teal-300 border border-teal-400/30 text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-[#00CFE8] animate-ping" />
              Live Hardware Gate Sync
            </span>
            <span className="text-xs text-slate-300">Tenant: ANVAYROBO Global Academy</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
            Biometric &amp; RFID Attendance Kiosk
          </h1>
          <p className="text-xs text-slate-300 max-w-2xl">
            Real-time multi-modal attendance capture engine connected to <strong>Posiflow Model T-6900 2D Presentation Scanner</strong> and <strong>Realtime Pro 304 Mini Face Recognition Terminal (RSS20240475119)</strong>.
          </p>
        </div>

        {/* Digital Clock */}
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 border border-white/15 text-right min-w-[200px]">
          <div className="text-[11px] font-semibold text-teal-300 uppercase tracking-wider">
            {currentDateStr || "Today"}
          </div>
          <div className="text-2xl font-mono font-black text-white tracking-widest mt-0.5">
            {currentTime || "--:--:--"}
          </div>
          <div className="text-[10px] text-slate-300 flex items-center justify-end gap-1 mt-0.5">
            <Wifi className="w-3 h-3 text-emerald-400" />
            <span>Gate Network Synced</span>
          </div>
        </div>
      </div>

      {/* Connected Hardware Device Telemetry Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Device 1: Posiflow T-6900 */}
        <Card className="border-teal-200 bg-gradient-to-br from-white via-teal-50/20 to-teal-50/50 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-teal-600 text-white flex items-center justify-center shadow-md shrink-0">
                <ScanLine className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sm text-slate-900">Posiflow Model T-6900</h3>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                    USB HID Active
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  2D Omnidirectional Presentation Scanner • Gate 1
                </p>
                <div className="font-mono text-[10.5px] text-teal-700 mt-1">
                  Serial: {POSIFLOW_DEVICE_SERIAL} • Instant QR Decode
                </div>
              </div>
            </div>
            <div className="text-right hidden sm:block">
              <Volume2 className="w-4 h-4 text-teal-600 ml-auto mb-1" />
              <span className="text-[10px] font-bold text-teal-800 bg-teal-100/80 px-2 py-0.5 rounded">
                Beep Sound ON
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Device 2: Realtime Pro 304 Mini */}
        <Card className="border-blue-200 bg-gradient-to-br from-white via-blue-50/20 to-blue-50/50 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shrink-0">
                <Camera className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sm text-slate-900">Realtime Pro 304 Mini</h3>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-300">
                    Push API 5005
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  AI Face Recognition + RFID Biometric Terminal • Gate 2
                </p>
                <div className="font-mono text-[10.5px] text-blue-700 mt-1">
                  Model: {REALTIME_DEVICE_SERIAL} • Dual Camera Sensor
                </div>
              </div>
            </div>
            <div className="text-right hidden sm:block">
              <ShieldCheck className="w-4 h-4 text-blue-600 ml-auto mb-1" />
              <span className="text-[10px] font-bold text-blue-800 bg-blue-100/80 px-2 py-0.5 rounded">
                99.4% Match Acc.
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Kiosk Interactive Section: Scanners + Live Punch Feedback */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Input & Hardware Trigger Station (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Station 1: Posiflow T-6900 Scanner Input */}
          <Card className="shadow-sm border-slate-200">
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div className="flex items-center gap-2">
                  <ScanLine className="w-4 h-4 text-teal-600" />
                  <span className="font-bold text-xs text-slate-800">
                    Gate 1: Posiflow T-6900 Barcode/QR Scanner
                  </span>
                </div>
                <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-mono">
                  Auto-Listen Active
                </span>
              </div>

              <p className="text-xs text-slate-500 leading-relaxed">
                Point student ID Card QR code in front of the Posiflow T-6900 scanner, or enter the code manually below:
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handlePosiflowScan(barcodeInput);
                }}
                className="flex items-center gap-2"
              >
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="Scan or enter Admission No (e.g. ADM-2026-0042)..."
                  value={barcodeInput}
                  onChange={(e) => setBarcodeInput(e.target.value)}
                  className="flex-1 h-9 px-3 rounded-lg border border-slate-300 text-xs font-mono font-semibold focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none"
                />
                <Button variant="primary" size="sm" type="submit" className="bg-teal-600 hover:bg-teal-700">
                  Punch
                </Button>
              </form>

              {/* Quick Sample Students to Test Scan */}
              <div className="pt-2 border-t border-slate-100">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                  1-Click Test Scanners (Seeded Students):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {students.slice(0, 4).map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => handlePosiflowScan(s.admissionNumber)}
                      className="px-2 py-1 rounded bg-slate-100 hover:bg-teal-100 text-[11px] font-mono text-slate-700 hover:text-teal-900 border border-slate-200 transition-colors"
                    >
                      {s.firstName}: {s.admissionNumber}
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Station 2: Realtime Pro 304 Mini Face Scanner Simulation */}
          <Card className="shadow-sm border-slate-200">
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div className="flex items-center gap-2">
                  <Camera className="w-4 h-4 text-blue-600" />
                  <span className="font-bold text-xs text-slate-800">
                    Gate 2: Realtime Pro 304 Mini (Face Scan)
                  </span>
                </div>
                <span className="text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded font-mono">
                  RSS20240475119
                </span>
              </div>

              <p className="text-xs text-slate-500 leading-relaxed">
                Simulates facial detection telemetry push packet transmitted by Realtime Pro 304 Mini terminal to SchoolIQ webhook:
              </p>

              <div className="flex items-center gap-2">
                <select
                  value={selectedStudentForFace}
                  onChange={(e) => setSelectedStudentForFace(e.target.value)}
                  className="flex-1 h-9 px-2 rounded-lg border border-slate-300 text-xs text-slate-800 font-semibold"
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.admissionNumber}>
                      {s.fullName} ({s.currentClass}-{s.currentSection}) • {s.admissionNumber}
                    </option>
                  ))}
                </select>

                <Button
                  variant="primary"
                  size="sm"
                  type="button"
                  onClick={handleRealtimeFaceScan}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Simulate Face
                </Button>
              </div>

              <div className="p-2.5 bg-blue-50/60 rounded-lg border border-blue-200 text-[11px] text-blue-900 flex items-center justify-between">
                <span>Face Match Engine: <strong>AI Dual-Lens IR</strong></span>
                <span className="font-mono font-bold text-blue-700">Latency: 0.18s</span>
              </div>
            </CardContent>
          </Card>

          {/* Quick Links */}
          <div className="flex items-center justify-between px-1 text-xs">
            <Link
              href="/attendance/students"
              className="text-blue-600 font-bold hover:underline flex items-center gap-1"
            >
              <span>View Student Roll Call Register</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
            <Link
              href="/academics/students/new"
              className="text-teal-700 font-bold hover:underline"
            >
              + Admit New Student
            </Link>
          </div>
        </div>

        {/* Right: Live Punch Screen Feedback & Today's Audit Log (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Real-time Punch Result Feedback Screen */}
          {lastResult && lastResult.student ? (
            <div
              className={`rounded-2xl p-5 border-2 shadow-lg transition-all animate-in fade-in zoom-in-95 duration-200 ${
                lastResult.isDuplicate
                  ? "bg-amber-50/90 border-amber-400 text-amber-950"
                  : "bg-emerald-50/90 border-emerald-500 text-emerald-950"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  {/* Student Photo / Initials Frame */}
                  <div className="w-16 h-16 rounded-2xl bg-[#081B4B] text-teal-300 font-bold text-xl flex items-center justify-center border-2 border-white shadow-md shrink-0">
                    {lastResult.student.firstName[0]}
                    {lastResult.student.lastName[0]}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-black uppercase tracking-wider ${
                          lastResult.isDuplicate
                            ? "bg-amber-200 text-amber-900"
                            : "bg-emerald-200 text-emerald-900"
                        }`}
                      >
                        {lastResult.isDuplicate ? "Duplicate Scan" : "Punch Successful"}
                      </span>
                      <span className="font-mono text-xs font-bold text-slate-600">
                        {lastResult.student.admissionNumber}
                      </span>
                    </div>

                    <h2 className="text-xl font-black text-slate-900 uppercase tracking-wide mt-1">
                      {lastResult.student.fullName}
                    </h2>

                    <p className="text-xs text-slate-600 font-medium">
                      {lastResult.student.currentClass} - Section {lastResult.student.currentSection} • Roll #{lastResult.student.currentRollNumber} • {lastResult.student.house}
                    </p>
                  </div>
                </div>

                {/* Status Indicator */}
                <div className="text-right">
                  <div
                    className={`text-lg font-black tracking-tight ${
                      lastResult.isDuplicate ? "text-amber-700" : "text-emerald-700"
                    }`}
                  >
                    {lastResult.punchLog?.status || "PRESENT"}
                  </div>
                  <div className="text-xs font-mono font-bold text-slate-600 mt-0.5">
                    {lastResult.punchLog?.punchTimeDisplay || currentTime}
                  </div>
                </div>
              </div>

              {/* Hardware Device Verified Pill */}
              <div className="mt-4 pt-3 border-t border-slate-300/60 flex flex-wrap items-center justify-between text-xs gap-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>
                    Verified via <strong>{lastResult.punchLog?.deviceName}</strong> ({lastResult.punchLog?.gateName})
                  </span>
                </div>
                {lastResult.punchLog?.confidenceScore && (
                  <span className="px-2 py-0.5 rounded bg-white text-blue-800 font-mono text-[11px] font-bold border border-blue-200">
                    Match Confidence: {lastResult.punchLog.confidenceScore}%
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl p-6 bg-slate-50 border-2 border-dashed border-slate-300 text-center space-y-2">
              <ScanLine className="w-10 h-10 text-slate-400 mx-auto" />
              <h3 className="font-bold text-sm text-slate-700">Kiosk Scanner Standing By</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Scan any student ID Card with the <strong>Posiflow T-6900</strong> or trigger a <strong>Realtime Pro 304 Face Scan</strong> to log instantaneous headcount.
              </p>
            </div>
          )}

          {/* Today's Gate Headcount Summary Cards */}
          <div className="grid grid-cols-4 gap-3">
            <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs text-center">
              <div className="text-[10px] font-bold text-slate-400 uppercase">Enrolled</div>
              <div className="text-lg font-black text-slate-900 mt-0.5">{totalStudents}</div>
            </div>
            <div className="bg-emerald-50/70 p-3 rounded-xl border border-emerald-200 shadow-2xs text-center">
              <div className="text-[10px] font-bold text-emerald-700 uppercase">Present Today</div>
              <div className="text-lg font-black text-emerald-800 mt-0.5">{presentCount}</div>
            </div>
            <div className="bg-rose-50/70 p-3 rounded-xl border border-rose-200 shadow-2xs text-center">
              <div className="text-[10px] font-bold text-rose-700 uppercase">Remaining</div>
              <div className="text-lg font-black text-rose-800 mt-0.5">{absentCount}</div>
            </div>
            <div className="bg-blue-50/70 p-3 rounded-xl border border-blue-200 shadow-2xs text-center">
              <div className="text-[10px] font-bold text-blue-700 uppercase">Realization</div>
              <div className="text-lg font-black text-blue-800 mt-0.5">{rate}%</div>
            </div>
          </div>

          {/* Live Stream Table: Today's Punches */}
          <Card className="shadow-sm border-slate-200 overflow-hidden">
            <div className="px-4 py-3 bg-slate-50/80 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-500" />
                <h4 className="font-bold text-xs text-slate-800">
                  Today&apos;s Real-Time Gate Headcount Stream ({todayPunches.length} Logs)
                </h4>
              </div>
              <button
                type="button"
                onClick={refreshData}
                className="text-xs text-slate-500 hover:text-blue-600 flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Refresh</span>
              </button>
            </div>

            <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 text-xs">
              {todayPunches.length === 0 ? (
                <div className="p-6 text-center text-slate-400 text-xs">
                  No gate punches recorded today yet. Scan a card above to begin.
                </div>
              ) : (
                todayPunches.map((log) => (
                  <div
                    key={log.id}
                    className="p-3 hover:bg-slate-50/80 transition-colors flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-100 font-bold text-slate-700 flex items-center justify-center font-mono text-xs shrink-0">
                        #{log.rollNumber}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900">{log.studentName}</div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          {log.admissionNo} • {log.className}-{log.sectionName}
                        </div>
                      </div>
                    </div>

                    <div className="text-right flex items-center gap-3">
                      <div className="text-right">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                            log.source === "POSIFLOW_T6900_QR"
                              ? "bg-teal-50 text-teal-700 border border-teal-200"
                              : "bg-blue-50 text-blue-700 border border-blue-200"
                          }`}
                        >
                          {log.source === "POSIFLOW_T6900_QR" ? "Posiflow T-6900" : "Realtime Face"}
                        </span>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                          {log.punchTimeDisplay}
                        </div>
                      </div>

                      <span
                        className={`px-2 py-1 rounded font-bold text-[11px] ${
                          log.status === "Present"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {log.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
