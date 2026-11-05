export type EmploymentStatus =
  | "Active"
  | "On Leave"
  | "Probation"
  | "Notice Period"
  | "Inactive"
  | "Resigned";

export type EmploymentType =
  | "Full-time"
  | "Part-time"
  | "Contract"
  | "Probation"
  | "Guest Lecturer";

export type StaffCategory = "Teaching" | "Non-Teaching" | "Administrative" | "Support";

export type Gender = "Male" | "Female" | "Other";

export type BloodGroup =
  | "A+"
  | "A-"
  | "B+"
  | "B-"
  | "O+"
  | "O-"
  | "AB+"
  | "AB-";

export type AttendanceStatus =
  | "Present"
  | "Absent"
  | "Half-day"
  | "Late"
  | "On Leave";

export type LeaveType =
  | "Casual Leave"
  | "Sick Leave"
  | "Earned Leave"
  | "Maternity Leave"
  | "Paternity Leave"
  | "Unpaid Leave"
  | "Compensatory Off"
  | "Other";

export type LeaveRequestStatus = "Pending" | "Approved" | "Rejected" | "Cancelled";

export type DocumentCategory =
  | "Identity Proof"
  | "Address Proof"
  | "Academic Qualification"
  | "Experience Certificate"
  | "Employment Contract"
  | "Medical Fitness"
  | "Police Verification"
  | "Other";

export type DocumentVerificationStatus =
  | "Verified"
  | "Pending Verification"
  | "Rejected"
  | "Expired";

export interface Address {
  street: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

export interface Qualification {
  id: string;
  degree: string;
  institution: string;
  specialization: string;
  passingYear: number;
  percentageOrCgpa: string;
}

export interface WorkExperience {
  id: string;
  institution: string;
  designation: string;
  startDate: string;
  endDate: string;
  totalYears: number;
  responsibilities: string;
}

export interface StaffDocument {
  id: string;
  employeeId: string;
  title: string;
  category: DocumentCategory;
  fileName: string;
  fileSize: string;
  fileUrl?: string;
  uploadDate: string;
  expiryDate?: string;
  status: DocumentVerificationStatus;
  verifiedBy?: string;
  verificationDate?: string;
  notes?: string;
}

export interface StaffAttendanceRecord {
  id: string;
  employeeId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  checkIn?: string;
  checkOut?: string;
  workHours?: number;
  remarks?: string;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  avatarUrl?: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string;
  status: LeaveRequestStatus;
  appliedOn: string;
  reviewedBy?: string;
  reviewedOn?: string;
  reviewRemarks?: string;
  documentUrl?: string;
}

export interface LeaveBalance {
  leaveType: LeaveType;
  totalQuota: number;
  used: number;
  pending: number;
  available: number;
}

export interface SubjectAllocation {
  id: string;
  class: string; // e.g. "Class 10"
  section: string; // e.g. "A"
  subject: string; // e.g. "Physics"
  periodsPerWeek: number;
  roomNumber: string;
}

export interface TimetableSlot {
  id: string;
  day: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday";
  periodNumber: number; // 1 to 8
  startTime: string; // e.g. "08:30 AM"
  endTime: string; // e.g. "09:15 AM"
  class?: string;
  section?: string;
  subject?: string;
  room?: string;
  isFreePeriod: boolean;
  notes?: string;
}

export interface PerformanceReview {
  id: string;
  employeeId: string;
  cycle: string; // e.g. "Annual Appraisal 2025-2026"
  reviewDate: string;
  teachingEffectivenessScore: number; // 1 to 5
  curriculumCompletionScore: number;
  studentEngagementScore: number;
  punctualityScore: number;
  overallRating: number;
  goalsAchieved: string[];
  managerFeedback: string;
  selfRating?: number;
  recommendation: "Promotion" | "Annual Increment" | "Performance Improvement Plan" | "Confirmed";
  reviewerName: string;
  reviewerDesignation: string;
  status: "Completed" | "Pending" | "Scheduled";
}

export interface ActivityLogItem {
  id: string;
  employeeId: string;
  timestamp: string;
  action: string;
  details: string;
  performedBy: string;
}

export interface Employee {
  id: string; // Permanent Unique Employee ID (e.g. "EMP-0101")
  code: string; // e.g. "101"
  fullName: string;
  email: string;
  phone: string;
  alternatePhone?: string;
  avatarUrl?: string;
  gender: Gender;
  dateOfBirth: string;
  bloodGroup: BloodGroup;
  religion?: string;
  casteCategory?: string;
  aadhaarNumber?: string;
  panNumber?: string;
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
  residentialAddress: Address;
  permanentAddress: Address;

  // Professional
  category: StaffCategory; // Teaching, Non-Teaching, etc.
  department: string;
  departmentId: string;
  designation: string;
  designationId: string;
  employmentType: EmploymentType;
  status: EmploymentStatus;
  joiningDate: string;
  confirmationDate?: string;
  probationEndDate?: string;
  reportingManagerId?: string;
  reportingManagerName?: string;
  workLocation: string;
  biometricId?: string;
  isClassTeacher?: boolean;
  assignedClassTeacherOf?: {
    class: string;
    section: string;
  };

  // Qualifications & Experience
  highestQualification: string;
  qualifications: Qualification[];
  workExperience: WorkExperience[];
  totalExperienceYears: number;
  teachingSubjects?: string[];
  certifications?: string[];

  // Workload summary
  weeklyTeachingHours?: number;
  maxTeachingHours?: number;
  allocatedPeriods?: number;
  subjectAllocations?: SubjectAllocation[];

  // Leave balances
  leaveBalances: LeaveBalance[];

  // Documents count
  verifiedDocumentsCount?: number;
  totalDocumentsCount?: number;

  // Rating
  performanceRating?: number; // e.g. 4.8
}

export interface Department {
  id: string;
  code: string; // e.g. "SCI"
  name: string; // e.g. "Department of Science"
  category: StaffCategory;
  headOfDepartmentId?: string;
  headOfDepartmentName?: string;
  headOfDepartmentAvatar?: string;
  totalEmployees: number;
  teachingStaffCount: number;
  nonTeachingStaffCount: number;
  location: string;
  description: string;
  status: "Active" | "Inactive";
}

export interface Designation {
  id: string;
  code: string; // e.g. "PGT-PHY"
  title: string; // e.g. "Post Graduate Teacher (PGT)"
  departmentId: string;
  departmentName: string;
  category: StaffCategory;
  gradeLevel: string; // e.g. "Grade 1 / Senior Faculty"
  reportsToDesignation: string; // e.g. "Principal / Vice Principal"
  employeeCount: number;
  vacancies: number;
  description: string;
}

export interface HrMetricSummary {
  totalEmployees: number;
  teachingStaff: number;
  nonTeachingStaff: number;
  presentToday: number;
  absentToday: number;
  onLeaveToday: number;
  newJoiningsThisSession: number;
  pendingLeaveApprovals: number;
  averageAttendanceRate: number; // percentage
  staffRetentionRate: number; // percentage
}

