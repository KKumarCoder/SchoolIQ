-- CreateEnum
CREATE TYPE "NotificationAudience" AS ENUM ('PLATFORM_ADMIN', 'SCHOOL_ADMIN', 'ACTOR_USER', 'STUDENT_PARENT');

-- CreateEnum
CREATE TYPE "NotificationCategory" AS ENUM ('MODULE_ALLOCATION', 'ONBOARDING', 'USER_SECURITY', 'ADMISSIONS', 'STUDENTS', 'EXAMINATIONS', 'SUPPORT', 'SUBSCRIPTION_BILLING', 'SCHOOL_PROFILE', 'GENERAL_ADMIN');

-- CreateEnum
CREATE TYPE "NotificationEventStatus" AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'PARTIAL', 'FAILED', 'SKIPPED');

-- CreateEnum
CREATE TYPE "EmailDeliveryStatus" AS ENUM ('QUEUED', 'SENT', 'RETRYING', 'FAILED', 'SKIPPED');

-- CreateTable
CREATE TABLE "notification_events" (
    "id" TEXT NOT NULL,
    "eventKey" TEXT NOT NULL,
    "category" "NotificationCategory" NOT NULL,
    "tenantId" TEXT,
    "idempotencyKey" TEXT NOT NULL,
    "actorUserId" TEXT,
    "actorEmail" TEXT,
    "actorName" TEXT,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "payloadJson" JSONB,
    "status" "NotificationEventStatus" NOT NULL DEFAULT 'PENDING',
    "totalRecipients" INTEGER NOT NULL DEFAULT 0,
    "sentCount" INTEGER NOT NULL DEFAULT 0,
    "failedCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "processedAt" TIMESTAMP(3),

    CONSTRAINT "notification_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notification_recipients" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "audience" "NotificationAudience" NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "roleLabel" TEXT,
    "status" "EmailDeliveryStatus" NOT NULL DEFAULT 'QUEUED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notification_recipients_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "email_delivery_logs" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "tenantId" TEXT,
    "recipientEmail" TEXT NOT NULL,
    "recipientName" TEXT,
    "recipientAudience" "NotificationAudience" NOT NULL,
    "subject" TEXT NOT NULL,
    "templateKey" TEXT NOT NULL,
    "htmlSnapshot" TEXT,
    "status" "EmailDeliveryStatus" NOT NULL DEFAULT 'QUEUED',
    "retryCount" INTEGER NOT NULL DEFAULT 0,
    "maxRetries" INTEGER NOT NULL DEFAULT 3,
    "nextRetryAt" TIMESTAMP(3),
    "provider" TEXT NOT NULL DEFAULT 'RESEND',
    "providerMessageId" TEXT,
    "errorDetails" TEXT,
    "sentAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "email_delivery_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notification_preferences" (
    "id" TEXT NOT NULL,
    "scopeKey" TEXT NOT NULL,
    "tenantId" TEXT,
    "category" "NotificationCategory" NOT NULL,
    "eventKey" TEXT NOT NULL DEFAULT '*',
    "isEnabled" BOOLEAN NOT NULL DEFAULT true,
    "isMandatory" BOOLEAN NOT NULL DEFAULT false,
    "customRecipients" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "updatedByUserId" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notification_preferences_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "notification_events_idempotencyKey_key" ON "notification_events"("idempotencyKey");

-- CreateIndex
CREATE INDEX "notification_events_tenantId_category_createdAt_idx" ON "notification_events"("tenantId", "category", "createdAt");

-- CreateIndex
CREATE INDEX "notification_events_eventKey_createdAt_idx" ON "notification_events"("eventKey", "createdAt");

-- CreateIndex
CREATE INDEX "notification_events_status_createdAt_idx" ON "notification_events"("status", "createdAt");

-- CreateIndex
CREATE INDEX "notification_recipients_email_createdAt_idx" ON "notification_recipients"("email", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "notification_recipients_eventId_audience_email_key" ON "notification_recipients"("eventId", "audience", "email");

-- CreateIndex
CREATE INDEX "email_delivery_logs_tenantId_status_createdAt_idx" ON "email_delivery_logs"("tenantId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "email_delivery_logs_status_nextRetryAt_idx" ON "email_delivery_logs"("status", "nextRetryAt");

-- CreateIndex
CREATE INDEX "email_delivery_logs_eventId_idx" ON "email_delivery_logs"("eventId");

-- CreateIndex
CREATE INDEX "notification_preferences_tenantId_category_idx" ON "notification_preferences"("tenantId", "category");

-- CreateIndex
CREATE UNIQUE INDEX "notification_preferences_scopeKey_category_eventKey_key" ON "notification_preferences"("scopeKey", "category", "eventKey");

-- AddForeignKey
ALTER TABLE "notification_events" ADD CONSTRAINT "notification_events_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification_recipients" ADD CONSTRAINT "notification_recipients_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "notification_events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "email_delivery_logs" ADD CONSTRAINT "email_delivery_logs_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "notification_events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "email_delivery_logs" ADD CONSTRAINT "email_delivery_logs_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification_preferences" ADD CONSTRAINT "notification_preferences_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
