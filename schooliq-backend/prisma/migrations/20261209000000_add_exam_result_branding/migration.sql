-- AlterTable
ALTER TABLE "tenants"
  ADD COLUMN IF NOT EXISTS "olympiadLogoUrl" TEXT,
  ADD COLUMN IF NOT EXISTS "coordinatorSignatureUrl" TEXT,
  ADD COLUMN IF NOT EXISTS "coordinatorName" TEXT,
  ADD COLUMN IF NOT EXISTS "coordinatorDesignation" TEXT,
  ADD COLUMN IF NOT EXISTS "resultCardTemplate" TEXT NOT NULL DEFAULT 'OLYMPIAD_CLASSIC',
  ADD COLUMN IF NOT EXISTS "resultCardBrandingUpdatedAt" TIMESTAMP(3);

