import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { TestReportSheetView } from "@/components/examination/TestReportSheetView";

export const metadata = {
  title: "Generate Admit Card — SchoolIQ",
};

export default function GenerateAdmitCardPage() {
  return (
    <DashboardLayout>
      <div className="w-full max-w-[1440px] mx-auto px-3 sm:px-6 pt-4">
        <TestReportSheetView />
      </div>
    </DashboardLayout>
  );
}
