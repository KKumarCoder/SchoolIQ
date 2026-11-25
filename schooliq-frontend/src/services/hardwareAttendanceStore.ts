"use client";

import { Student } from "@/types/students";
import { HardwarePunchLog, PunchSource, StudentAttendanceEntry } from "@/types/attendance";
import { MOCK_STUDENTS } from "@/data/students/mockData";
import { MOCK_STUDENT_ATTENDANCE_LIST } from "@/data/attendance/mockData";
import { recordAttendanceToTenant } from "./tenantDataStore";
import { getActiveAuthSession } from "./masterAdminStore";

const STORAGE_KEYS = {
  STUDENTS: "schooliq_students_cache_v1",
  PUNCH_LOGS: "schooliq_hardware_punches_v1",
  ATTENDANCE_ENTRIES: "schooliq_student_attendance_entries_v1",
};

export const CURRENT_SCHOOL_ID = "sch-anvayrobo-01";
export const POSIFLOW_DEVICE_SERIAL = "T6900-USB-01";
export const REALTIME_DEVICE_SERIAL = "RSS20240475119";

// Web Audio API Synthesizer for instant kiosk auditory feedback without external audio files
export const playKioskSound = (type: "success" | "duplicate" | "error") => {
  if (typeof window === "undefined") return;
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();

    if (type === "success") {
      // Pleasant upbeat two-tone chime (E5: 659Hz -> A5: 880Hz)
      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = "sine";
      osc1.frequency.setValueAtTime(659.25, now);
      osc1.frequency.exponentialRampToValueAtTime(880, now + 0.12);

      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      osc1.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(now);
      osc1.stop(now + 0.35);

      // Harmonious overtone
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(1318.5, now + 0.08);
      const gain2 = ctx.createGain();
      gain2.gain.setValueAtTime(0.08, now + 0.08);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.08);
      osc2.stop(now + 0.38);
    } else if (type === "duplicate") {
      // Low double buzz warning tone
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.setValueAtTime(280, now + 0.12);

      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.28);
    } else {
      // Error low beep
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(180, now);

      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.4);
    }
  } catch (e) {
    console.warn("AudioContext feedback unavailable:", e);
  }
};

// 1. Get all students (seeded + newly admitted)
export const getActiveStudents = (): Student[] => {
  if (typeof window === "undefined") return MOCK_STUDENTS;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.STUDENTS);
    if (!raw) return MOCK_STUDENTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : MOCK_STUDENTS;
  } catch {
    return MOCK_STUDENTS;
  }
};

// 2. Add student from admission form
export const saveNewAdmittedStudent = (student: Student): Student => {
  const current = getActiveStudents();
  const exists = current.some((s) => s.id === student.id || s.admissionNumber === student.admissionNumber);
  const updated = exists ? current.map((s) => (s.id === student.id ? student : s)) : [student, ...current];

  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent("schooliq_students_updated", { detail: student }));
    } catch (e) {
      console.warn("Failed saving student to localStorage:", e);
    }
  }
  return student;
};

// 3. Get punch logs
export const getHardwarePunchLogs = (): HardwarePunchLog[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PUNCH_LOGS);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
};

// 4. Get student daily attendance entries
export const getActiveAttendanceEntries = (): StudentAttendanceEntry[] => {
  if (typeof window === "undefined") return MOCK_STUDENT_ATTENDANCE_LIST;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ATTENDANCE_ENTRIES);
    if (!raw) return MOCK_STUDENT_ATTENDANCE_LIST;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : MOCK_STUDENT_ATTENDANCE_LIST;
  } catch {
    return MOCK_STUDENT_ATTENDANCE_LIST;
  }
};

// 5. Hardware Punch Handler (handles both Posiflow T-6900 QR and Realtime 304 Mini Face)
export interface PunchResult {
  success: boolean;
  isDuplicate: boolean;
  message: string;
  student?: Student;
  punchLog?: HardwarePunchLog;
}

export const processHardwarePunch = (
  rawCode: string,
  source: PunchSource,
  options?: {
    confidenceScore?: number;
    gateName?: string;
  }
): PunchResult => {
  const cleanedCode = rawCode.trim().toUpperCase();
  if (!cleanedCode) {
    playKioskSound("error");
    return { success: false, isDuplicate: false, message: "Empty code received" };
  }

  const allStudents = getActiveStudents();
  const todayStr = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
  const now = new Date();
  const timeDisplay = now.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  // Match student by admissionNumber, id, biometricEnrollmentId, or rollNumber
  const matchedStudent = allStudents.find((s) => {
    return (
      s.admissionNumber.toUpperCase() === cleanedCode ||
      s.id.toUpperCase() === cleanedCode ||
      `ADM-2026-${s.currentRollNumber}`.toUpperCase() === cleanedCode ||
      s.currentRollNumber === cleanedCode ||
      cleanedCode.includes(s.admissionNumber.toUpperCase()) ||
      cleanedCode.includes(s.id.toUpperCase())
    );
  });

  if (!matchedStudent) {
    playKioskSound("error");
    return {
      success: false,
      isDuplicate: false,
      message: `Unrecognized Student ID / QR Code: "${rawCode}". Student record not found.`,
    };
  }

  // Check if student is already punched today
  const existingPunches = getHardwarePunchLogs();
  const alreadyPunched = existingPunches.find(
    (p) => p.studentId === matchedStudent.id && p.date === todayStr
  );

  if (alreadyPunched) {
    playKioskSound("duplicate");
    return {
      success: true,
      isDuplicate: true,
      student: matchedStudent,
      punchLog: alreadyPunched,
      message: `${matchedStudent.fullName} already marked Present at ${alreadyPunched.punchTimeDisplay} via ${alreadyPunched.deviceName}.`,
    };
  }

  // Determine Late vs Present based on 08:30 AM threshold
  const isLate = now.getHours() > 8 || (now.getHours() === 8 && now.getMinutes() > 30);
  const status = isLate ? "Late" : "Present";

  const deviceName =
    source === "POSIFLOW_T6900_QR"
      ? "Posiflow Model T-6900 2D Scanner"
      : source === "REALTIME_304MINI_FACE"
      ? "Realtime Pro 304 Mini Face Terminal"
      : source === "RFID_GATE"
      ? "RFID Boom Barrier Gate"
      : "Teacher Roll Call";

  const deviceSerialNumber =
    source === "POSIFLOW_T6900_QR"
      ? POSIFLOW_DEVICE_SERIAL
      : source === "REALTIME_304MINI_FACE"
      ? REALTIME_DEVICE_SERIAL
      : "SYS-MANUAL";

  const newLog: HardwarePunchLog = {
    id: `punch-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    schoolId: CURRENT_SCHOOL_ID,
    studentId: matchedStudent.id,
    studentName: matchedStudent.fullName,
    admissionNo: matchedStudent.admissionNumber,
    className: matchedStudent.currentClass,
    sectionName: matchedStudent.currentSection,
    rollNumber: matchedStudent.currentRollNumber,
    punchTimestamp: now.toISOString(),
    punchTimeDisplay: timeDisplay,
    date: todayStr,
    source,
    deviceName,
    deviceSerialNumber,
    status,
    confidenceScore: options?.confidenceScore ?? (source === "REALTIME_304MINI_FACE" ? 99.4 : undefined),
    syncStatus: "Synced",
    gateName: options?.gateName || (source === "POSIFLOW_T6900_QR" ? "Main Entrance - Gate 1" : "Academic Block - Gate 2"),
  };

  // Save punch log
  const updatedLogs = [newLog, ...existingPunches];
  try {
    localStorage.setItem(STORAGE_KEYS.PUNCH_LOGS, JSON.stringify(updatedLogs));
  } catch (e) {
    console.warn("Storage write error:", e);
  }

  // Update student daily attendance entries
  const currentEntries = getActiveAttendanceEntries();
  const entryIndex = currentEntries.findIndex(
    (e) => e.studentId === matchedStudent.id && e.date === todayStr
  );

  let updatedEntries: StudentAttendanceEntry[];
  if (entryIndex >= 0) {
    updatedEntries = [...currentEntries];
    updatedEntries[entryIndex] = {
      ...updatedEntries[entryIndex],
      status,
      checkInTime: timeDisplay,
      isMarkedBiometric: true,
      punchSource: source,
      deviceSerial: deviceSerialNumber,
      remarks: `Marked via ${deviceName} at ${timeDisplay}`,
    };
  } else {
    const newEntry: StudentAttendanceEntry = {
      id: `att-${Date.now()}-${matchedStudent.id}`,
      studentId: matchedStudent.id,
      admissionNo: matchedStudent.admissionNumber,
      rollNumber: matchedStudent.currentRollNumber,
      studentName: matchedStudent.fullName,
      classId: `cls-${matchedStudent.currentClass.toLowerCase().replace(/\s+/g, "-")}`,
      className: matchedStudent.currentClass,
      sectionName: matchedStudent.currentSection,
      date: todayStr,
      status,
      checkInTime: timeDisplay,
      isMarkedBiometric: true,
      punchSource: source,
      deviceSerial: deviceSerialNumber,
      remarks: `Marked via ${deviceName} at ${timeDisplay}`,
      schoolId: CURRENT_SCHOOL_ID,
    };
    updatedEntries = [newEntry, ...currentEntries];
  }

  try {
    localStorage.setItem(STORAGE_KEYS.ATTENDANCE_ENTRIES, JSON.stringify(updatedEntries));
  } catch (e) {
    console.warn("Storage write error:", e);
  }

  // Play crisp auditory success feedback
  playKioskSound("success");

  // Broadcast event across components and update tenant metrics
  if (typeof window !== "undefined") {
    try {
      const session = getActiveAuthSession();
      const tenantCode = session?.tenant?.schoolCode || session?.tenant?.id || "SRPS";
      const totalStudents = allStudents.length;
      const presentCount = updatedEntries.filter(
        (e) => e.date === todayStr && (e.status === "Present" || e.status === "Late")
      ).length;
      const attendancePct = totalStudents > 0 ? Math.min(100, Math.round((presentCount / totalStudents) * 100)) : 100;
      recordAttendanceToTenant(tenantCode, attendancePct);
    } catch {}

    window.dispatchEvent(
      new CustomEvent("schooliq_attendance_punched", {
        detail: { student: matchedStudent, punchLog: newLog },
      })
    );
  }

  return {
    success: true,
    isDuplicate: false,
    message: `${matchedStudent.fullName} (${matchedStudent.currentClass}-${matchedStudent.currentSection}) marked ${status.toUpperCase()}!`,
    student: matchedStudent,
    punchLog: newLog,
  };
};
