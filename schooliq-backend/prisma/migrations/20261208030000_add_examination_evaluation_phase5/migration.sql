-- Alter existing examination & identity tables safely (reversible, additive)
ALTER TABLE "tenant_memberships"
  ADD COLUMN IF NOT EXISTS "assignedScope" JSONB;

ALTER TABLE "students"
  ADD COLUMN IF NOT EXISTS "userId" TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS "students_userId_key" ON "students"("userId");

ALTER TABLE "exams"
  ADD COLUMN IF NOT EXISTS "gradeScale" JSONB,
  ADD COLUMN IF NOT EXISTS "evaluationConfig" JSONB;

ALTER TABLE "exam_sections"
  ADD COLUMN IF NOT EXISTS "requiredQuestionCount" INTEGER;

ALTER TABLE "questions"
  ADD COLUMN IF NOT EXISTS "markingRubric" TEXT,
  ADD COLUMN IF NOT EXISTS "numericTolerance" DECIMAL(10,6),
  ADD COLUMN IF NOT EXISTS "acceptedTextAnswers" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

ALTER TABLE "exam_questions"
  ADD COLUMN IF NOT EXISTS "markingRubric" TEXT;

ALTER TABLE "answer_key_entries"
  ADD COLUMN IF NOT EXISTS "acceptedTextAnswers" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN IF NOT EXISTS "numericAnswer" DECIMAL(14,6),
  ADD COLUMN IF NOT EXISTS "numericTolerance" DECIMAL(10,6),
  ADD COLUMN IF NOT EXISTS "multiSelectPolicy" TEXT,
  ADD COLUMN IF NOT EXISTS "markingRubric" TEXT;

-- CreateEnum
CREATE TYPE "EvaluationLifecycleStatus" AS ENUM (
  'SCAN_COMPLETED',
  'NEEDS_REVIEW',
  'READY_FOR_EVALUATION',
  'EVALUATION_PROCESSING',
  'EVALUATED',
  'RESULT_REVIEW',
  'APPROVED',
  'PUBLISHED',
  'FAILED'
);

-- CreateEnum
CREATE TYPE "QuestionEvaluationOutcome" AS ENUM (
  'CORRECT',
  'INCORRECT',
  'UNANSWERED',
  'PARTIAL',
  'PENDING_SUBJECTIVE',
  'BONUS',
  'EXCLUDED_OPTIONAL'
);

-- CreateTable
CREATE TABLE "exam_evaluations" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "examId" TEXT NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "status" "EvaluationLifecycleStatus" NOT NULL DEFAULT 'SCAN_COMPLETED',
    "answerKeyId" TEXT,
    "answerKeyVersion" INTEGER NOT NULL,
    "answerKeySnapshot" JSONB NOT NULL,
    "isLockedForProcessing" BOOLEAN NOT NULL DEFAULT false,
    "totalStudents" INTEGER NOT NULL DEFAULT 0,
    "readyCount" INTEGER NOT NULL DEFAULT 0,
    "evaluatedCount" INTEGER NOT NULL DEFAULT 0,
    "failedCount" INTEGER NOT NULL DEFAULT 0,
    "pendingReviewCount" INTEGER NOT NULL DEFAULT 0,
    "pendingSubjectiveCount" INTEGER NOT NULL DEFAULT 0,
    "sectionSummary" JSONB,
    "analyticsSnapshot" JSONB,
    "approvedByUserId" TEXT,
    "approvedByName" TEXT,
    "approvedAt" TIMESTAMP(3),
    "publishedAt" TIMESTAMP(3),
    "createdByUserId" TEXT,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "errorSummary" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "exam_evaluations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "student_exam_results" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "examId" TEXT NOT NULL,
    "examEvaluationId" TEXT NOT NULL,
    "studentExamId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "paperSetId" TEXT,
    "paperSetCode" TEXT,
    "answerKeyId" TEXT,
    "answerKeyVersion" INTEGER NOT NULL,
    "scanJobId" TEXT,
    "scanPageId" TEXT,
    "evaluationVersion" INTEGER NOT NULL DEFAULT 1,
    "status" "EvaluationLifecycleStatus" NOT NULL DEFAULT 'EVALUATED',
    "totalMarks" DECIMAL(8,2) NOT NULL,
    "maxMarks" DECIMAL(8,2) NOT NULL,
    "obtainedMarks" DECIMAL(8,2) NOT NULL,
    "percentage" DECIMAL(6,2) NOT NULL,
    "grade" TEXT,
    "isPassed" BOOLEAN NOT NULL DEFAULT false,
    "passingMarks" DECIMAL(8,2) NOT NULL,
    "correctCount" INTEGER NOT NULL DEFAULT 0,
    "incorrectCount" INTEGER NOT NULL DEFAULT 0,
    "unansweredCount" INTEGER NOT NULL DEFAULT 0,
    "partialCount" INTEGER NOT NULL DEFAULT 0,
    "bonusCount" INTEGER NOT NULL DEFAULT 0,
    "excludedOptionalCount" INTEGER NOT NULL DEFAULT 0,
    "pendingSubjectiveCount" INTEGER NOT NULL DEFAULT 0,
    "sectionScores" JSONB NOT NULL,
    "evaluatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "evaluatorUserId" TEXT,
    "evaluatorName" TEXT,
    "isApproved" BOOLEAN NOT NULL DEFAULT false,
    "approvedByUserId" TEXT,
    "approvedAt" TIMESTAMP(3),
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "isLatestPublished" BOOLEAN NOT NULL DEFAULT false,
    "publishedAt" TIMESTAMP(3),
    "errorReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "student_exam_results_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "question_evaluations" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "examId" TEXT NOT NULL,
    "examEvaluationId" TEXT NOT NULL,
    "studentExamResultId" TEXT NOT NULL,
    "studentExamId" TEXT NOT NULL,
    "examQuestionId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "questionType" "QuestionType" NOT NULL,
    "printedQuestionNumber" INTEGER NOT NULL,
    "baseQuestionNumber" INTEGER NOT NULL,
    "paperSetCode" TEXT,
    "scanResponseId" TEXT,
    "studentResponseRaw" TEXT,
    "normalizedResponse" TEXT,
    "correctAnswerSnapshot" JSONB,
    "outcome" "QuestionEvaluationOutcome" NOT NULL,
    "maxMarks" DECIMAL(6,2) NOT NULL,
    "marksAwarded" DECIMAL(6,2) NOT NULL,
    "negativeApplied" DECIMAL(6,2) NOT NULL DEFAULT 0,
    "isBonus" BOOLEAN NOT NULL DEFAULT false,
    "isOptional" BOOLEAN NOT NULL DEFAULT false,
    "needsManualGrading" BOOLEAN NOT NULL DEFAULT false,
    "isManuallyGraded" BOOLEAN NOT NULL DEFAULT false,
    "graderUserId" TEXT,
    "graderName" TEXT,
    "gradedAt" TIMESTAMP(3),
    "feedback" TEXT,
    "rubricUsed" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "question_evaluations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "result_publications" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "examId" TEXT NOT NULL,
    "examEvaluationId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "publishedByUserId" TEXT NOT NULL,
    "publishedByName" TEXT,
    "approvedByUserId" TEXT,
    "approvedByName" TEXT,
    "publishedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "approvedAt" TIMESTAMP(3),
    "notes" TEXT,
    "studentCount" INTEGER NOT NULL DEFAULT 0,
    "passedCount" INTEGER NOT NULL DEFAULT 0,
    "averageMarks" DECIMAL(8,2) NOT NULL DEFAULT 0,
    "highestMarks" DECIMAL(8,2) NOT NULL DEFAULT 0,
    "lowestMarks" DECIMAL(8,2) NOT NULL DEFAULT 0,
    "summarySnapshot" JSONB NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "result_publications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "result_revisions" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "examId" TEXT NOT NULL,
    "previousPublicationId" TEXT,
    "newPublicationId" TEXT,
    "previousEvaluationId" TEXT,
    "newEvaluationId" TEXT,
    "previousVersion" INTEGER NOT NULL,
    "newVersion" INTEGER NOT NULL,
    "studentExamId" TEXT,
    "reason" TEXT NOT NULL,
    "requestedByUserId" TEXT NOT NULL,
    "requestedByName" TEXT,
    "approvedByUserId" TEXT,
    "approvedByName" TEXT,
    "changedDetails" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "result_revisions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "exam_evaluations_examId_version_key" ON "exam_evaluations"("examId", "version");
CREATE INDEX "exam_evaluations_tenantId_examId_status_idx" ON "exam_evaluations"("tenantId", "examId", "status");

CREATE UNIQUE INDEX "student_exam_results_examEvaluationId_studentExamId_key" ON "student_exam_results"("examEvaluationId", "studentExamId");
CREATE INDEX "student_exam_results_tenantId_examId_isLatestPublished_idx" ON "student_exam_results"("tenantId", "examId", "isLatestPublished");
CREATE INDEX "student_exam_results_tenantId_studentId_isLatestPublished_idx" ON "student_exam_results"("tenantId", "studentId", "isLatestPublished");
CREATE INDEX "student_exam_results_tenantId_examId_evaluationVersion_idx" ON "student_exam_results"("tenantId", "examId", "evaluationVersion");

CREATE UNIQUE INDEX "question_evaluations_studentExamResultId_examQuestionId_key" ON "question_evaluations"("studentExamResultId", "examQuestionId");
CREATE INDEX "question_evaluations_tenantId_examEvaluationId_needsManualGrading_idx" ON "question_evaluations"("tenantId", "examEvaluationId", "needsManualGrading");
CREATE INDEX "question_evaluations_tenantId_examId_examQuestionId_idx" ON "question_evaluations"("tenantId", "examId", "examQuestionId");

CREATE UNIQUE INDEX "result_publications_examId_version_key" ON "result_publications"("examId", "version");
CREATE INDEX "result_publications_tenantId_examId_isActive_idx" ON "result_publications"("tenantId", "examId", "isActive");

CREATE INDEX "result_revisions_tenantId_examId_createdAt_idx" ON "result_revisions"("tenantId", "examId", "createdAt");

-- AddForeignKey
ALTER TABLE "exam_evaluations" ADD CONSTRAINT "exam_evaluations_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "exam_evaluations" ADD CONSTRAINT "exam_evaluations_examId_fkey" FOREIGN KEY ("examId") REFERENCES "exams"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "exam_evaluations" ADD CONSTRAINT "exam_evaluations_answerKeyId_fkey" FOREIGN KEY ("answerKeyId") REFERENCES "answer_keys"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "student_exam_results" ADD CONSTRAINT "student_exam_results_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "student_exam_results" ADD CONSTRAINT "student_exam_results_examId_fkey" FOREIGN KEY ("examId") REFERENCES "exams"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "student_exam_results" ADD CONSTRAINT "student_exam_results_examEvaluationId_fkey" FOREIGN KEY ("examEvaluationId") REFERENCES "exam_evaluations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "student_exam_results" ADD CONSTRAINT "student_exam_results_studentExamId_fkey" FOREIGN KEY ("studentExamId") REFERENCES "student_exams"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "student_exam_results" ADD CONSTRAINT "student_exam_results_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "student_exam_results" ADD CONSTRAINT "student_exam_results_paperSetId_fkey" FOREIGN KEY ("paperSetId") REFERENCES "paper_sets"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "student_exam_results" ADD CONSTRAINT "student_exam_results_answerKeyId_fkey" FOREIGN KEY ("answerKeyId") REFERENCES "answer_keys"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "student_exam_results" ADD CONSTRAINT "student_exam_results_scanJobId_fkey" FOREIGN KEY ("scanJobId") REFERENCES "omr_scan_jobs"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "student_exam_results" ADD CONSTRAINT "student_exam_results_scanPageId_fkey" FOREIGN KEY ("scanPageId") REFERENCES "omr_scan_pages"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "question_evaluations" ADD CONSTRAINT "question_evaluations_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "question_evaluations" ADD CONSTRAINT "question_evaluations_examId_fkey" FOREIGN KEY ("examId") REFERENCES "exams"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "question_evaluations" ADD CONSTRAINT "question_evaluations_examEvaluationId_fkey" FOREIGN KEY ("examEvaluationId") REFERENCES "exam_evaluations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "question_evaluations" ADD CONSTRAINT "question_evaluations_studentExamResultId_fkey" FOREIGN KEY ("studentExamResultId") REFERENCES "student_exam_results"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "question_evaluations" ADD CONSTRAINT "question_evaluations_examQuestionId_fkey" FOREIGN KEY ("examQuestionId") REFERENCES "exam_questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "question_evaluations" ADD CONSTRAINT "question_evaluations_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "questions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "result_publications" ADD CONSTRAINT "result_publications_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "result_publications" ADD CONSTRAINT "result_publications_examId_fkey" FOREIGN KEY ("examId") REFERENCES "exams"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "result_publications" ADD CONSTRAINT "result_publications_examEvaluationId_fkey" FOREIGN KEY ("examEvaluationId") REFERENCES "exam_evaluations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "result_revisions" ADD CONSTRAINT "result_revisions_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "result_revisions" ADD CONSTRAINT "result_revisions_examId_fkey" FOREIGN KEY ("examId") REFERENCES "exams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

