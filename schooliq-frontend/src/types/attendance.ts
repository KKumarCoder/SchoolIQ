export type AttendanceStatus =
  | "Present"
  | "Absent"
  | "Late"
  | "Half Day"
  | "On Leave"
  | "Weekly Off";

export type PunchSource =
  | "POSIFLOW_T6900_QR"
  | "REALTIME_304MINI_FACE"
  | "MANUAL_TEACHER_APP"
  | "RFID_GATE";

export interface HardwarePunchLog {
  id: string;
  schoolId: string;
  studentId: string;
  studentName: string;
  admissionNo: string;
  className: string;
  sectionName: string;
  rollNumber: string;
  punchTimestamp: string;
  punchTimeDisplay: string;
  date: string;
  source: PunchSource;
  deviceName: string;
  deviceSerialNumber: string;
  status: AttendanceStatus;
  confidenceScore?: number;
  syncStatus: "Synced" | "Pending_Push";
  gateName: string;
}

export type LeaveApprovalStatus = "Pending" | "Approved" | "Rejected";

export type CorrectionApprovalStatus = "Pending" | "Approved" | "Rejected";

export type AlertSeverity = "high" | "medium" | "low";

export interface AttendanceKPIs {
  totalStudents: number;
  studentsPresentToday: number;
  studentsAbsentToday: number;
  studentsOnLeaveToday: number;
  studentAttendanceRate: number; // percentage e.g. 94.9
  totalStaff: number;
  staffPresentToday: number;
  staffAbsentToday: number;
  staffOnLeaveToday: number;
  staffAttendanceRate: number; // percentage e.g. 95.8
  pendingLeaveApprovals: number;
  pendingCorrectionRequests: number;
  activeLowAttendanceAlerts: number;
  unsubmittedClassSections: number;
}

export interface StudentAttendanceEntry {
  id: string;
  studentId: string; // references SIS student ID
  admissionNo: string;
  rollNumber: string;
  studentName: string;
  avatar?: string;
  classId: string;
  className: string;
  sectionName: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  checkInTime?: string;
  remarks?: string;
  isMarkedBiometric?: boolean;
  punchSource?: PunchSource;
  deviceSerial?: string;
  schoolId?: string;
}

export interface StaffAttendanceEntry {
  id: string;
  employeeId: string; // references Staff employee ID
  employeeName: string;
  avatar?: string;
  department: string;
  designation: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  checkInTime?: string; // e.g. "08:15 AM"
  checkOutTime?: string; // e.g. "03:45 PM"
  workHours?: string; // e.g. "7 hrs 30 mins"
  remarks?: string;
  deviceSource?: "Biometric Thumb" | "Face Recognition RFID" | "Admin Manual" | "Staff Portal";
}

export interface StudentLeaveRequest {
  id: string;
  studentId: string;
  studentName: string;
  rollNumber: string;
  className: string;
  sectionName: string;
  parentName: string;
  parentContact: string;
  leaveType: "Medical / Sickness" | "Family Event" | "Bereavement" | "Sports / Olympiad" | "Other";
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string;
  supportingDocName?: string;
  status: LeaveApprovalStatus;
  appliedDate: string;
  reviewedBy?: string;
  reviewRemarks?: string;
}

export interface AttendanceCorrectionRequest {
  id: string;
  personType: "Student" | "Staff";
  personId: string;
  personName: string;
  identifier: string; // Roll No / Employee ID
  classOrDepartment: string;
  date: string;
  originalStatus: AttendanceStatus;
  requestedStatus: AttendanceStatus;
  reason: string;
  requestedBy: string; // Teacher or Admin name
  requestedAt: string;
  approvalStatus: CorrectionApprovalStatus;
  reviewedBy?: string;
  actionDate?: string;
}

export interface AttendanceAlertItem {
  id: string;
  type: "Consecutive Absences" | "Below 75% Threshold" | "Frequent Late Arrival" | "Class Absentee Spike" | "Staff Absentee";
  severity: AlertSeverity;
  title: string;
  description: string;
  targetId: string;
  targetName: string;
  targetMeta: string; // e.g. "Class 10-A • Roll #15"
  attendancePercentage?: number;
  consecutiveDays?: number;
  dateTriggered: string;
}

export interface AttendanceRegisterDayStatus {
  day: number;
  status: AttendanceStatus | "Holiday" | "Sunday";
  inTime?: string;
}

export interface StudentMonthlyRegisterRecord {
  studentId: string;
  admissionNo: string;
  rollNumber: string;
  studentName: string;
  className: string;
  sectionName: string;
  days: Record<number, AttendanceStatus | "Holiday" | "Sunday">;
  totalPresent: number;
  totalAbsent: number;
  totalLeave: number;
  totalLate: number;
  attendancePercentage: number;
}

export interface StaffMonthlyRegisterRecord {
  employeeId: string;
  employeeName: string;
  department: string;
  designation: string;
  days: Record<number, AttendanceStatus | "Holiday" | "Sunday">;
  totalPresent: number;
  totalAbsent: number;
  totalLeave: number;
  totalLate: number;
  attendancePercentage: number;
}

export interface AttendanceSettingsConfig {
  minimumPercentageThreshold: number; // e.g. 75 (CBSE SARAS requirement)
  schoolStartTime: string; // "08:30"
  lateGracePeriodMinutes: number; // 15
  halfDayDepartureTime: string; // "12:00"
  dailySubmissionDeadline: string; // "09:30 AM"
  workingDays: string[]; // ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
  requirePrincipalApprovalForCorrections: boolean;
  autoSmsAlertOnAbsence: boolean;
  consecutiveDaysAlertTrigger: number; // 3 days
}

