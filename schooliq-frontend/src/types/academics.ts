export type ClassLevel = "Pre-Primary" | "Primary" | "Middle" | "Secondary" | "Senior Secondary";

export type Stream = "General" | "Science" | "Commerce" | "Humanities";

export type SubjectType = "Core" | "Elective" | "Practical / Lab" | "Co-Curricular" | "Vocational";

export type SyllabusStatus = "Completed" | "In Progress" | "Upcoming" | "Delayed";

export type LessonPlanStatus = "Draft" | "Pending Review" | "Approved" | "Revision Requested";

export type AssignmentStatus = "Active" | "Due Soon" | "Closed" | "Archived";

export type SubmissionStatus = "Submitted" | "Late Submission" | "Pending" | "Graded";

export interface AcademicSection {
  id: string; // e.g. "sec-10a"
  classId: string;
  name: string; // e.g. "A"
  fullName: string; // e.g. "Class 10 - Section A"
  classTeacherId: string; // references Employee ID from Staff
  classTeacherName: string;
  classTeacherAvatar?: string;
  roomNumber: string; // e.g. "Room 204"
  capacity: number; // e.g. 40
  enrolledStudentsCount: number; // e.g. 38
  academicSession: string; // e.g. "2026-2027"
}

export interface SchoolClass {
  id: string; // e.g. "cls-10"
  code: string; // e.g. "10"
  name: string; // e.g. "Class 10"
  level: ClassLevel;
  stream?: Stream;
  sections: AcademicSection[];
  totalCapacity: number;
  totalEnrolled: number;
  subjectsCount: number;
  orderIndex: number;
}

export interface CurriculumChapter {
  id: string;
  chapterNumber: number;
  title: string;
  description: string;
  allocatedHours: number;
  completedHours: number;
  status: SyllabusStatus;
  keyTopics: string[];
}

export interface AcademicSubject {
  id: string; // e.g. "sub-phy-11"
  code: string; // e.g. "PHY-1101"
  name: string; // e.g. "Physics"
  shortName: string; // e.g. "PHY"
  type: SubjectType;
  classes: string[]; // e.g. ["Class 11", "Class 12"]
  headTeacherId: string; // references Employee ID
  headTeacherName: string;
  weeklyPeriodsRequired: number; // e.g. 6
  hasTheory: boolean;
  hasPractical: boolean;
  maxTheoryMarks: number;
  maxPracticalMarks: number;
  totalChapters: number;
  completedChapters: number;
  syllabusProgressPercentage: number;
  chapters?: CurriculumChapter[];
}

export interface AcademicSession {
  id: string;
  name: string; // e.g. "2026-2027"
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  status: "Active" | "Upcoming" | "Archived";
  totalInstructionalDays: number;
}

export interface AcademicTerm {
  id: string;
  sessionId: string;
  name: string; // e.g. "Term 1 (First Half)"
  startDate: string;
  endDate: string;
  weightagePercentage: number; // e.g. 40%
  status: "In Progress" | "Upcoming" | "Completed";
}

export interface GradeScaleItem {
  id: string;
  grade: string; // e.g. "A1"
  minScore: number; // e.g. 91
  maxScore: number; // e.g. 100
  gradePoint: number; // e.g. 10.0
  description: string; // e.g. "Outstanding / Top 1/8th"
}

export interface BellPeriod {
  periodNumber: number; // 0 for Zero period, 1 to 8
  label: string; // e.g. "Period 1"
  startTime: string; // "08:30"
  endTime: string; // "09:15"
  isBreak: boolean;
  breakName?: string; // "Morning Recess" | "Lunch Break"
}

export interface TimetableEntry {
  id: string;
  day: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday";
  periodNumber: number; // 1 to 8
  classId: string;
  className: string; // "Class 10"
  sectionName: string; // "A"
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  teacherId: string; // references Employee ID
  teacherName: string;
  roomNumber: string;
  isPublished: boolean;
}

export interface LessonPlan {
  id: string;
  teacherId: string;
  teacherName: string;
  teacherAvatar?: string;
  class: string; // "Class 11"
  section: string; // "A"
  subject: string; // "Physics"
  chapterNumber: number;
  chapterTitle: string;
  topic: string; // "Electromagnetic Induction & Faraday's Law"
  learningObjectives: string[]; // ["Understand flux changes", "Apply Lenz law"]
  pedagogyMethod: string; // "Experiential STEM Demo & Numerical Solving"
  teachingAids: string[]; // ["PhET Simulation", "Coil & Magnet Kit"]
  scheduledDate: string; // "2026-11-06"
  completionPercentage: number;
  status: LessonPlanStatus;
  reviewedBy?: string;
  reviewRemarks?: string;
}

export interface HomeworkAssignment {
  id: string;
  title: string;
  class: string; // "Class 10"
  section: string; // "A"
  subject: string; // "Mathematics"
  assignedDate: string; // "2026-11-04"
  dueDate: string; // "2026-11-07"
  teacherId: string;
  teacherName: string;
  teacherAvatar?: string;
  maxMarks: number;
  description: string;
  attachmentFileName?: string;
  attachmentFileSize?: string;
  totalSubmissions: number;
  evaluatedSubmissions: number;
  totalStudents: number;
  status: AssignmentStatus;
}

export interface StudentSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  studentName: string;
  rollNumber: string;
  submissionDate: string;
  status: SubmissionStatus;
  marksAwarded?: number;
  feedback?: string;
  fileAttachment?: string;
}

export interface AcademicMetricSummary {
  totalClasses: number;
  totalSections: number;
  totalStudentsEnrolled: number;
  totalSubjects: number;
  averageClassOccupancyRate: number; // percentage
  syllabusCompletionRate: number; // percentage
  lessonPlansApprovedRate: number; // percentage
  activeTimetableConflicts: number;
}

