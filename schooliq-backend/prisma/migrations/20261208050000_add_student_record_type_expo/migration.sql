-- CreateEnum
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'StudentRecordType') THEN
    CREATE TYPE "StudentRecordType" AS ENUM ('REGULAR', 'EXAM_CANDIDATE');
  END IF;
END $$;

-- AlterTable
ALTER TABLE "students"
  ADD COLUMN IF NOT EXISTS "recordType" "StudentRecordType" NOT NULL DEFAULT 'REGULAR',
  ADD COLUMN IF NOT EXISTS "expoCampaign" TEXT,
  ADD COLUMN IF NOT EXISTS "externalSchoolName" TEXT;

-- CreateIndex
CREATE INDEX IF NOT EXISTS "students_tenantId_recordType_status_idx"
  ON "students"("tenantId", "recordType", "status");

