import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { CbseReportStudioView } from "@/components/examination/CbseReportStudioView";

export const metadata = {
  title: "CBSE Report Studio — SchoolIQ",
};

export default function CbseReportStudioPage() {
  return (
    <DashboardLayout>
      <div className="w-full max-w-[1440px] mx-auto px-3 sm:px-6 pt-4">
        <CbseReportStudioView />
      </div>
    </DashboardLayout>
  );
}
