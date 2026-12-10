-- CreateTable
CREATE TABLE IF NOT EXISTS "omr_teacher_duties" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "examId" TEXT NOT NULL,
    "classId" TEXT NOT NULL,
    "className" TEXT NOT NULL,
    "teacherId" TEXT NOT NULL,
    "teacherName" TEXT NOT NULL,
    "teacherEmail" TEXT NOT NULL,
    "scanJobId" TEXT,
    "uploadedCount" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "omr_teacher_duties_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "omr_teacher_duties_tenantId_examId_classId_teacherId_key" ON "omr_teacher_duties"("tenantId", "examId", "classId", "teacherId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "omr_teacher_duties_tenantId_examId_idx" ON "omr_teacher_duties"("tenantId", "examId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "omr_teacher_duties_tenantId_teacherId_idx" ON "omr_teacher_duties"("tenantId", "teacherId");

