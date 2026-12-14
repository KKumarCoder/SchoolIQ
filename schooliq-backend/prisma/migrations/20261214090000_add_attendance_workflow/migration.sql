-- CreateEnum
CREATE TYPE "LeaveRequestStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "CorrectionTarget" AS ENUM ('STUDENT', 'STAFF');

-- CreateEnum
CREATE TYPE "CorrectionRequestStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "StaffAttendanceSource" AS ENUM ('BIOMETRIC', 'MANUAL', 'STAFF_PORTAL');

-- CreateEnum
CREATE TYPE "AttendanceDayType" AS ENUM ('HOLIDAY', 'WEEKLY_OFF', 'EXAM', 'EVENT');

-- CreateTable
CREATE TABLE "student_leave_requests" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "leaveType" TEXT NOT NULL,
    "startDate" DATE NOT NULL,
    "endDate" DATE NOT NULL,
    "totalDays" INTEGER NOT NULL DEFAULT 1,
    "reason" TEXT NOT NULL,
    "supportingDocUrl" TEXT,
    "status" "LeaveRequestStatus" NOT NULL DEFAULT 'PENDING',
    "appliedByName" TEXT,
    "appliedById" TEXT,
    "reviewedByName" TEXT,
    "reviewedById" TEXT,
    "reviewRemarks" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "student_leave_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "attendance_correction_requests" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "target" "CorrectionTarget" NOT NULL DEFAULT 'STUDENT',
    "studentId" TEXT,
    "membershipId" TEXT,
    "date" DATE NOT NULL,
    "originalStatus" "AttendanceStatus",
    "requestedStatus" "AttendanceStatus" NOT NULL,
    "reason" TEXT NOT NULL,
    "requestedByName" TEXT,
    "requestedById" TEXT,
    "status" "CorrectionRequestStatus" NOT NULL DEFAULT 'PENDING',
    "reviewedByName" TEXT,
    "reviewedById" TEXT,
    "reviewRemarks" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "attendance_correction_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "staff_attendances" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "membershipId" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "status" "AttendanceStatus" NOT NULL DEFAULT 'PRESENT',
    "checkInTime" TEXT,
    "checkOutTime" TEXT,
    "workMinutes" INTEGER,
    "source" "StaffAttendanceSource" NOT NULL DEFAULT 'MANUAL',
    "remarks" TEXT,
    "editedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "staff_attendances_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "attendance_policies" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "minimumPercentage" INTEGER NOT NULL DEFAULT 75,
    "schoolStartTime" TEXT NOT NULL DEFAULT '08:30',
    "lateGracePeriodMinutes" INTEGER NOT NULL DEFAULT 15,
    "halfDayDepartureTime" TEXT NOT NULL DEFAULT '12:00',
    "dailySubmissionDeadline" TEXT NOT NULL DEFAULT '09:30',
    "lateCutoffTime" TEXT NOT NULL DEFAULT '08:15',
    "absenceAlertTime" TEXT NOT NULL DEFAULT '09:00',
    "workingDays" JSONB NOT NULL DEFAULT '["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"]',
    "requirePrincipalApprovalForCorrections" BOOLEAN NOT NULL DEFAULT true,
    "autoSmsAlertOnAbsence" BOOLEAN NOT NULL DEFAULT true,
    "consecutiveDaysAlertTrigger" INTEGER NOT NULL DEFAULT 3,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "attendance_policies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "attendance_holidays" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "name" TEXT NOT NULL,
    "type" "AttendanceDayType" NOT NULL DEFAULT 'HOLIDAY',
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "attendance_holidays_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "attendance_alert_acks" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "alertKey" TEXT NOT NULL,
    "acknowledgedBy" TEXT,
    "acknowledgedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "attendance_alert_acks_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "student_leave_requests_tenantId_status_startDate_idx" ON "student_leave_requests"("tenantId", "status", "startDate");

-- CreateIndex
CREATE INDEX "student_leave_requests_tenantId_studentId_startDate_idx" ON "student_leave_requests"("tenantId", "studentId", "startDate");

-- CreateIndex
CREATE INDEX "attendance_correction_requests_tenantId_status_createdAt_idx" ON "attendance_correction_requests"("tenantId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "staff_attendances_tenantId_date_status_idx" ON "staff_attendances"("tenantId", "date", "status");

-- CreateIndex
CREATE UNIQUE INDEX "staff_attendances_tenantId_membershipId_date_key" ON "staff_attendances"("tenantId", "membershipId", "date");

-- CreateIndex
CREATE UNIQUE INDEX "attendance_policies_tenantId_key" ON "attendance_policies"("tenantId");

-- CreateIndex
CREATE INDEX "attendance_holidays_tenantId_date_idx" ON "attendance_holidays"("tenantId", "date");

-- CreateIndex
CREATE UNIQUE INDEX "attendance_holidays_tenantId_date_key" ON "attendance_holidays"("tenantId", "date");

-- CreateIndex
CREATE UNIQUE INDEX "attendance_alert_acks_tenantId_alertKey_key" ON "attendance_alert_acks"("tenantId", "alertKey");

-- AddForeignKey
ALTER TABLE "student_leave_requests" ADD CONSTRAINT "student_leave_requests_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_leave_requests" ADD CONSTRAINT "student_leave_requests_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attendance_correction_requests" ADD CONSTRAINT "attendance_correction_requests_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attendance_correction_requests" ADD CONSTRAINT "attendance_correction_requests_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attendance_correction_requests" ADD CONSTRAINT "attendance_correction_requests_membershipId_fkey" FOREIGN KEY ("membershipId") REFERENCES "tenant_memberships"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "staff_attendances" ADD CONSTRAINT "staff_attendances_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "staff_attendances" ADD CONSTRAINT "staff_attendances_membershipId_fkey" FOREIGN KEY ("membershipId") REFERENCES "tenant_memberships"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attendance_policies" ADD CONSTRAINT "attendance_policies_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attendance_holidays" ADD CONSTRAINT "attendance_holidays_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attendance_alert_acks" ADD CONSTRAINT "attendance_alert_acks_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
