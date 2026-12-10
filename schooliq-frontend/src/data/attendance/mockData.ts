import {
  AttendanceKPIs,
  StudentAttendanceEntry,
  StaffAttendanceEntry,
  StudentLeaveRequest,
  AttendanceCorrectionRequest,
  AttendanceAlertItem,
  StudentMonthlyRegisterRecord,
  StaffMonthlyRegisterRecord,
  AttendanceSettingsConfig,
} from "@/types/attendance";

export const MOCK_ATTENDANCE_KPIS: AttendanceKPIs = {
  totalStudents: 0,
  studentsPresentToday: 0,
  studentsAbsentToday: 0,
  studentsOnLeaveToday: 0,
  studentAttendanceRate: 0,
  totalStaff: 0,
  staffPresentToday: 0,
  staffAbsentToday: 0,
  staffOnLeaveToday: 0,
  staffAttendanceRate: 0,
  pendingLeaveApprovals: 0,
  pendingCorrectionRequests: 0,
  activeLowAttendanceAlerts: 0,
  unsubmittedClassSections: 0,
};

export const MOCK_STUDENT_ATTENDANCE_LIST: StudentAttendanceEntry[] = [];
export const MOCK_STAFF_ATTENDANCE_LIST: StaffAttendanceEntry[] = [];
export const MOCK_STUDENT_LEAVES: StudentLeaveRequest[] = [];
export const MOCK_ATTENDANCE_CORRECTIONS: AttendanceCorrectionRequest[] = [];
export const MOCK_CORRECTION_REQUESTS = MOCK_ATTENDANCE_CORRECTIONS;
export const MOCK_ATTENDANCE_ALERTS: AttendanceAlertItem[] = [];
export const MOCK_DAILY_ATTENDANCE_TREND: Array<{
  date: string;
  studentsPresent: number;
  staffPresent: number;
}> = [];
export const MOCK_MONTHLY_ATTENDANCE_TREND: Array<{
  month: string;
  rate: number;
}> = [];
export const MOCK_CLASSWISE_ATTENDANCE_CHART: Array<{
  className: string;
  attendanceRate: number;
}> = [];
export const MOCK_ATTENDANCE_DISTRIBUTION_PIE: Array<{
  name: string;
  value: number;
  color: string;
}> = [];
export const MOCK_STUDENT_MONTHLY_REGISTER: StudentMonthlyRegisterRecord[] = [];
export const MOCK_STAFF_MONTHLY_REGISTER: StaffMonthlyRegisterRecord[] = [];

export const MOCK_ATTENDANCE_SETTINGS: AttendanceSettingsConfig = {
  minimumPercentageThreshold: 75,
  schoolStartTime: "08:30",
  lateGracePeriodMinutes: 15,
  halfDayDepartureTime: "12:00",
  dailySubmissionDeadline: "09:30 AM",
  workingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  requirePrincipalApprovalForCorrections: true,
  autoSmsAlertOnAbsence: false,
  consecutiveDaysAlertTrigger: 3,
};
