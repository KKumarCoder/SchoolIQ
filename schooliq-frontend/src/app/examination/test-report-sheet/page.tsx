import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { TestReportSheetBlankView } from "@/components/examination/TestReportSheetBlankView";

export const metadata = {
  title: "Test Report Sheet — SchoolIQ",
};

export default function TestReportSheetPage() {
  return (
    <DashboardLayout>
      <div className="w-full max-w-[1440px] mx-auto px-3 sm:px-6 pt-4">
        <TestReportSheetBlankView />
      </div>
    </DashboardLayout>
  );
}
