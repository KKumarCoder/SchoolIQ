import { Suspense } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { EvaluationDashboardView } from "@/components/examination/EvaluationDashboardView";

export const metadata = {
  title: "Evaluation, Grading & Result Management — SchoolIQ",
  description:
    "Deterministic examination evaluation, subjective grading, cohort analytics, approval, and versioned result publication.",
};

export default function EvaluationDashboardPage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="flex h-64 items-center justify-center text-xs text-slate-400">
            Loading Evaluation Dashboard...
          </div>
        }
      >
        <EvaluationDashboardView />
      </Suspense>
    </DashboardLayout>
  );
}

