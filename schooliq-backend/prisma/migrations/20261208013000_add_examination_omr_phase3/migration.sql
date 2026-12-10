-- CreateEnum
CREATE TYPE "OmrGenerationJobStatus" AS ENUM ('QUEUED', 'PROCESSING', 'COMPLETED', 'PARTIAL_FAILED', 'FAILED');

-- CreateEnum
CREATE TYPE "OmrSheetStatus" AS ENUM ('ACTIVE', 'REVOKED', 'SUPERSEDED');

-- CreateTable
CREATE TABLE "omr_templates" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "pageSize" TEXT NOT NULL DEFAULT 'A4',
    "orientation" TEXT NOT NULL DEFAULT 'PORTRAIT',
    "optionsPerQuestion" INTEGER NOT NULL DEFAULT 4,
    "maxQuestionsPerPage" INTEGER NOT NULL DEFAULT 60,
    "layoutSpec" JSONB NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "omr_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "omr_generation_jobs" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "examId" TEXT NOT NULL,
    "templateCode" TEXT NOT NULL,
    "templateVersion" TEXT NOT NULL,
    "status" "OmrGenerationJobStatus" NOT NULL DEFAULT 'QUEUED',
    "totalRequested" INTEGER NOT NULL DEFAULT 0,
    "processedCount" INTEGER NOT NULL DEFAULT 0,
    "failedCount" INTEGER NOT NULL DEFAULT 0,
    "optionsSnapshot" JSONB,
    "errorSummary" TEXT,
    "createdByUserId" TEXT,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "omr_generation_jobs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "omr_sheets" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "examId" TEXT NOT NULL,
    "studentExamId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "paperSetId" TEXT,
    "jobId" TEXT,
    "paperSetCode" TEXT NOT NULL DEFAULT 'MASTER',
    "templateCode" TEXT NOT NULL,
    "templateVersion" TEXT NOT NULL,
    "generationNumber" INTEGER NOT NULL DEFAULT 1,
    "questionCount" INTEGER NOT NULL,
    "pageCount" INTEGER NOT NULL DEFAULT 1,
    "optionsPerQuestion" INTEGER NOT NULL DEFAULT 4,
    "qrTokenHash" TEXT NOT NULL,
    "qrTokenEncrypted" TEXT NOT NULL,
    "tokenHint" TEXT NOT NULL,
    "status" "OmrSheetStatus" NOT NULL DEFAULT 'ACTIVE',
    "layoutSnapshot" JSONB NOT NULL,
    "isRevoked" BOOLEAN NOT NULL DEFAULT false,
    "revokedAt" TIMESTAMP(3),
    "revokedByUserId" TEXT,
    "revokedReason" TEXT,
    "createdByUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "omr_sheets_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "omr_templates_code_key" ON "omr_templates"("code");

-- CreateIndex
CREATE INDEX "omr_templates_tenantId_isActive_idx" ON "omr_templates"("tenantId", "isActive");

-- CreateIndex
CREATE INDEX "omr_generation_jobs_tenantId_examId_createdAt_idx" ON "omr_generation_jobs"("tenantId", "examId", "createdAt");

-- CreateIndex
CREATE INDEX "omr_generation_jobs_tenantId_status_idx" ON "omr_generation_jobs"("tenantId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "omr_sheets_qrTokenHash_key" ON "omr_sheets"("qrTokenHash");

-- CreateIndex
CREATE INDEX "omr_sheets_tenantId_examId_status_idx" ON "omr_sheets"("tenantId", "examId", "status");

-- CreateIndex
CREATE INDEX "omr_sheets_tenantId_studentExamId_status_idx" ON "omr_sheets"("tenantId", "studentExamId", "status");

-- CreateIndex
CREATE INDEX "omr_sheets_tenantId_jobId_idx" ON "omr_sheets"("tenantId", "jobId");

-- CreateIndex
CREATE UNIQUE INDEX "omr_sheets_studentExamId_generationNumber_key" ON "omr_sheets"("studentExamId", "generationNumber");

-- AddForeignKey
ALTER TABLE "omr_templates" ADD CONSTRAINT "omr_templates_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "omr_generation_jobs" ADD CONSTRAINT "omr_generation_jobs_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "omr_generation_jobs" ADD CONSTRAINT "omr_generation_jobs_examId_fkey" FOREIGN KEY ("examId") REFERENCES "exams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "omr_sheets" ADD CONSTRAINT "omr_sheets_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "omr_sheets" ADD CONSTRAINT "omr_sheets_examId_fkey" FOREIGN KEY ("examId") REFERENCES "exams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "omr_sheets" ADD CONSTRAINT "omr_sheets_studentExamId_fkey" FOREIGN KEY ("studentExamId") REFERENCES "student_exams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "omr_sheets" ADD CONSTRAINT "omr_sheets_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "omr_sheets" ADD CONSTRAINT "omr_sheets_paperSetId_fkey" FOREIGN KEY ("paperSetId") REFERENCES "paper_sets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "omr_sheets" ADD CONSTRAINT "omr_sheets_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "omr_generation_jobs"("id") ON DELETE SET NULL ON UPDATE CASCADE;


-- Guarantee at most one ACTIVE OMR sheet per StudentExam assignment concurrently
CREATE UNIQUE INDEX "omr_sheets_active_student_exam_key" ON "omr_sheets"("studentExamId") WHERE "status" = 'ACTIVE';
