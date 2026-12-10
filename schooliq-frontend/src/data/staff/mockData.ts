import {
  Employee,
  Department,
  Designation,
  HrMetricSummary,
  LeaveRequest,
  StaffAttendanceRecord,
  StaffDocument,
  PerformanceReview,
  ActivityLogItem,
  TimetableSlot,
} from "@/types/staff";

export const MOCK_HR_METRICS: HrMetricSummary = {
  totalEmployees: 0,
  teachingStaff: 0,
  nonTeachingStaff: 0,
  presentToday: 0,
  absentToday: 0,
  onLeaveToday: 0,
  newJoiningsThisSession: 0,
  pendingLeaveApprovals: 0,
  averageAttendanceRate: 0,
  staffRetentionRate: 0,
};

export const MOCK_DEPARTMENTS: Department[] = [];
export const MOCK_DESIGNATIONS: Designation[] = [];
export const MOCK_EMPLOYEES: Employee[] = [];
export const MOCK_LEAVE_REQUESTS: LeaveRequest[] = [];
export const MOCK_ATTENDANCE_TODAY: StaffAttendanceRecord[] = [];
export const MOCK_TIMETABLE_SLOTS: Record<string, TimetableSlot[]> = {};
export const MOCK_STAFF_DOCUMENTS: StaffDocument[] = [];
export const MOCK_PERFORMANCE_REVIEWS: PerformanceReview[] = [];
export const MOCK_ACTIVITY_LOGS: ActivityLogItem[] = [];
export const MOCK_DEPARTMENT_DISTRIBUTION: Array<{
  name: string;
  count: number;
  value: number;
  color: string;
}> = [];
export const MOCK_STAFF_TYPE_DISTRIBUTION: Array<{
  name: string;
  value: number;
  color: string;
}> = [];
export const MOCK_MONTHLY_ATTENDANCE_TREND: Array<{
  month: string;
  rate: number;
  attendance: number;
  teaching: number;
  nonTeaching: number;
}> = [];
export const MOCK_STAFF_JOINING_TREND: Array<{
  year: string;
  joined: number;
  count: number;
}> = [];
export const MOCK_UPCOMING_BIRTHDAYS: Array<{
  id: string;
  name: string;
  date: string;
  department: string;
  avatar: string;
  role: string;
}> = [];
