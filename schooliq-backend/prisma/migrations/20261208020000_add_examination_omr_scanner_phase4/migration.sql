-- CreateEnum
CREATE TYPE "OmrScanJobStatus" AS ENUM ('QUEUED', 'PROCESSING', 'NEEDS_REVIEW', 'COMPLETED', 'PARTIAL_FAILED', 'FAILED');

-- CreateEnum
CREATE TYPE "OmrScanPageStatus" AS ENUM ('PENDING', 'ALIGNED', 'QR_INVALID', 'MARKER_FAILED', 'PROCESSED', 'REJECTED');

-- CreateEnum
CREATE TYPE "OmrResponseStatus" AS ENUM ('DETECTED', 'BLANK', 'MULTIPLE_MARKS', 'AMBIGUOUS', 'LOW_CONFIDENCE', 'INVALID_SHEET');

-- CreateTable
CREATE TABLE "omr_scan_jobs" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "examId" TEXT NOT NULL,
    "uploadedByUserId" TEXT,
    "originalFileName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "fileSizeBytes" INTEGER NOT NULL,
    "fileSha256" TEXT NOT NULL,
    "originalStoragePath" TEXT NOT NULL,
    "status" "OmrScanJobStatus" NOT NULL DEFAULT 'QUEUED',
    "totalPages" INTEGER NOT NULL DEFAULT 0,
    "processedPages" INTEGER NOT NULL DEFAULT 0,
    "flaggedPages" INTEGER NOT NULL DEFAULT 0,
    "failedPages" INTEGER NOT NULL DEFAULT 0,
    "workerVersion" TEXT NOT NULL DEFAULT 'omr-cv-v1.0.0',
    "calibrationConfig" JSONB NOT NULL,
    "errorSummary" TEXT,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "omr_scan_jobs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "omr_scan_pages" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "scanJobId" TEXT NOT NULL,
    "examId" TEXT NOT NULL,
    "omrSheetId" TEXT,
    "studentExamId" TEXT,
    "studentId" TEXT,
    "pageIndex" INTEGER NOT NULL,
    "detectedOmrPage" INTEGER,
    "paperSetCode" TEXT,
    "status" "OmrScanPageStatus" NOT NULL DEFAULT 'PENDING',
    "rawPageImagePath" TEXT,
    "alignedPageImagePath" TEXT,
    "qrDetected" BOOLEAN NOT NULL DEFAULT false,
    "qrConfidence" DOUBLE PRECISION,
    "qrStatus" TEXT,
    "alignmentConfidence" DOUBLE PRECISION,
    "markerDetails" JSONB,
    "diagnostics" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "omr_scan_pages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "omr_scan_responses" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "scanJobId" TEXT NOT NULL,
    "scanPageId" TEXT NOT NULL,
    "examId" TEXT NOT NULL,
    "omrSheetId" TEXT,
    "studentExamId" TEXT,
    "printedQuestionNumber" INTEGER NOT NULL,
    "baseQuestionNumber" INTEGER,
    "examQuestionId" TEXT,
    "detectedOption" TEXT,
    "detectionStatus" "OmrResponseStatus" NOT NULL,
    "confidenceScore" DOUBLE PRECISION NOT NULL,
    "fillRatios" JSONB NOT NULL,
    "omrPageNumber" INTEGER NOT NULL,
    "coordinateRef" JSONB,
    "needsReview" BOOLEAN NOT NULL DEFAULT false,
    "finalOption" TEXT,
    "isManuallyCorrected" BOOLEAN NOT NULL DEFAULT false,
    "correctedByUserId" TEXT,
    "correctedAt" TIMESTAMP(3),
    "correctionReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "omr_scan_responses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "omr_scan_corrections" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "responseId" TEXT NOT NULL,
    "previousOption" TEXT,
    "correctedOption" TEXT,
    "previousStatus" "OmrResponseStatus" NOT NULL,
    "correctedByUserId" TEXT NOT NULL,
    "correctedByName" TEXT,
    "reason" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "omr_scan_corrections_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "omr_scan_jobs_tenantId_examId_fileSha256_idx" ON "omr_scan_jobs"("tenantId", "examId", "fileSha256");

-- CreateIndex
CREATE INDEX "omr_scan_jobs_tenantId_status_createdAt_idx" ON "omr_scan_jobs"("tenantId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "omr_scan_pages_tenantId_examId_status_idx" ON "omr_scan_pages"("tenantId", "examId", "status");

-- CreateIndex
CREATE INDEX "omr_scan_pages_tenantId_omrSheetId_idx" ON "omr_scan_pages"("tenantId", "omrSheetId");

-- CreateIndex
CREATE UNIQUE INDEX "omr_scan_pages_scanJobId_pageIndex_key" ON "omr_scan_pages"("scanJobId", "pageIndex");

-- CreateIndex
CREATE INDEX "omr_scan_responses_tenantId_examId_omrSheetId_idx" ON "omr_scan_responses"("tenantId", "examId", "omrSheetId");

-- CreateIndex
CREATE INDEX "omr_scan_responses_scanJobId_needsReview_idx" ON "omr_scan_responses"("scanJobId", "needsReview");

-- CreateIndex
CREATE UNIQUE INDEX "omr_scan_responses_scanPageId_printedQuestionNumber_key" ON "omr_scan_responses"("scanPageId", "printedQuestionNumber");

-- CreateIndex
CREATE INDEX "omr_scan_corrections_tenantId_responseId_createdAt_idx" ON "omr_scan_corrections"("tenantId", "responseId", "createdAt");

-- AddForeignKey
ALTER TABLE "omr_scan_jobs" ADD CONSTRAINT "omr_scan_jobs_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "omr_scan_jobs" ADD CONSTRAINT "omr_scan_jobs_examId_fkey" FOREIGN KEY ("examId") REFERENCES "exams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "omr_scan_pages" ADD CONSTRAINT "omr_scan_pages_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "omr_scan_pages" ADD CONSTRAINT "omr_scan_pages_scanJobId_fkey" FOREIGN KEY ("scanJobId") REFERENCES "omr_scan_jobs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "omr_scan_pages" ADD CONSTRAINT "omr_scan_pages_examId_fkey" FOREIGN KEY ("examId") REFERENCES "exams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "omr_scan_pages" ADD CONSTRAINT "omr_scan_pages_omrSheetId_fkey" FOREIGN KEY ("omrSheetId") REFERENCES "omr_sheets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "omr_scan_pages" ADD CONSTRAINT "omr_scan_pages_studentExamId_fkey" FOREIGN KEY ("studentExamId") REFERENCES "student_exams"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "omr_scan_pages" ADD CONSTRAINT "omr_scan_pages_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "omr_scan_responses" ADD CONSTRAINT "omr_scan_responses_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "omr_scan_responses" ADD CONSTRAINT "omr_scan_responses_scanJobId_fkey" FOREIGN KEY ("scanJobId") REFERENCES "omr_scan_jobs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "omr_scan_responses" ADD CONSTRAINT "omr_scan_responses_scanPageId_fkey" FOREIGN KEY ("scanPageId") REFERENCES "omr_scan_pages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "omr_scan_responses" ADD CONSTRAINT "omr_scan_responses_examId_fkey" FOREIGN KEY ("examId") REFERENCES "exams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "omr_scan_corrections" ADD CONSTRAINT "omr_scan_corrections_responseId_fkey" FOREIGN KEY ("responseId") REFERENCES "omr_scan_responses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

