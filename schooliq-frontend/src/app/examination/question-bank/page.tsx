import { Suspense } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { QuestionBankView } from "@/components/examination/QuestionBankView";

export const metadata = {
  title: "Question Bank — SchoolIQ",
  description: "Create, filter, and version school-specific examination questions and diagrams.",
};

export default function QuestionBankPage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="flex h-64 items-center justify-center text-xs text-slate-400">
            Loading question bank...
          </div>
        }
      >
        <QuestionBankView />
      </Suspense>
    </DashboardLayout>
  );
}

