import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ReportSettingView } from "@/components/examination/ReportSettingView";

export const metadata = {
  title: "Report Setting — SchoolIQ",
};

export default function ReportSettingPage() {
  return (
    <DashboardLayout>
      <div className="w-full max-w-[1440px] mx-auto px-3 sm:px-6 pt-4">
        <ReportSettingView />
      </div>
    </DashboardLayout>
  );
}
