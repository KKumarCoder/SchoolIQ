import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StaffBulkExcelUploadView } from "@/components/staff/StaffBulkExcelUploadView";

export const metadata = {
  title: "Bulk Staff Excel Upload — SchoolIQ",
};

export default function StaffBulkExcelUploadPage() {
  return (
    <DashboardLayout>
      <div className="mx-auto w-full max-w-[1440px] px-3 pt-4 sm:px-6">
        <StaffBulkExcelUploadView />
      </div>
    </DashboardLayout>
  );
}
