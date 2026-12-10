import { Suspense } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ExaminationsListView } from "@/components/examination/ExaminationsListView";

export const metadata = {
  title: "Examinations — SchoolIQ",
  description: "Manage school examinations, schedules, paper sets, and board-style question papers.",
};

export default function ExaminationsPage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="flex h-64 items-center justify-center text-xs text-slate-400">
            Loading examinations...
          </div>
        }
      >
        <ExaminationsListView />
      </Suspense>
    </DashboardLayout>
  );
}

