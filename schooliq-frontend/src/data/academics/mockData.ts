import {
  SchoolClass,
  AcademicSubject,
  AcademicSession,
  AcademicTerm,
  GradeScaleItem,
  BellPeriod,
  TimetableEntry,
  LessonPlan,
  HomeworkAssignment,
  StudentSubmission,
  AcademicMetricSummary,
} from "@/types/academics";

export const MOCK_ACADEMIC_METRICS: AcademicMetricSummary = {
  totalClasses: 0,
  totalSections: 0,
  totalStudentsEnrolled: 0,
  totalSubjects: 0,
  averageClassOccupancyRate: 0,
  syllabusCompletionRate: 0,
  lessonPlansApprovedRate: 0,
  activeTimetableConflicts: 0,
};

export const MOCK_CLASSES: SchoolClass[] = [];
export const MOCK_SUBJECTS: AcademicSubject[] = [];
export const MOCK_ACADEMIC_SESSIONS: AcademicSession[] = [];
export const MOCK_ACADEMIC_TERMS: AcademicTerm[] = [];
export const MOCK_GRADE_SCALES: GradeScaleItem[] = [];
export const MOCK_BELL_PERIODS: BellPeriod[] = [];
export const MOCK_TIMETABLE_ENTRIES: TimetableEntry[] = [];
export const MOCK_LESSON_PLANS: LessonPlan[] = [];
export const MOCK_HOMEWORK_ASSIGNMENTS: HomeworkAssignment[] = [];
export const MOCK_STUDENT_SUBMISSIONS: StudentSubmission[] = [];
export const MOCK_SYLLABUS_CHART_DATA: Array<{
  subject: string;
  completed: number;
  remaining: number;
}> = [];
