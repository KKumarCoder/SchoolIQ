import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AllAdmitTemplatesView } from "@/components/examination/AllAdmitTemplatesView";

export const metadata = {
  title: "All Template — SchoolIQ",
};

export default function AllAdmitTemplatesPage() {
  return (
    <DashboardLayout>
      <div className="w-full max-w-[1440px] mx-auto px-3 sm:px-6 pt-4">
        <AllAdmitTemplatesView />
      </div>
    </DashboardLayout>
  );
}
