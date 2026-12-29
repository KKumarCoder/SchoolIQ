import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StaffBulkPhotoUploadView } from "@/components/staff/StaffBulkPhotoUploadView";

export const metadata = {
  title: "Bulk Staff Photo Upload — SchoolIQ",
};

export default function StaffBulkPhotoUploadPage() {
  return (
    <DashboardLayout>
      <div className="mx-auto w-full max-w-[1440px] px-3 pt-4 sm:px-6">
        <StaffBulkPhotoUploadView />
      </div>
    </DashboardLayout>
  );
}
