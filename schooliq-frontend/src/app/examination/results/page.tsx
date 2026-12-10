import { Suspense } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StudentResultsView } from "@/components/examination/StudentResultsView";

export const metadata = {
  title: "Published Examination Results — SchoolIQ",
  description:
    "View published examination results, section-wise performance, and downloadable official marksheet PDFs.",
};

export default function StudentResultsPage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="flex h-64 items-center justify-center text-xs text-slate-400">
            Loading Published Results...
          </div>
        }
      >
        <StudentResultsView />
      </Suspense>
    </DashboardLayout>
  );
}

