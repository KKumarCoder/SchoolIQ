import { Suspense } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { QuestionPaperDesignerView } from "@/components/examination/QuestionPaperDesignerView";

export const metadata = {
  title: "Question Paper Designer Studio — SchoolIQ",
  description: "Interactive A4 board-style question paper studio with answer keys, paper sets, PDF, and LaTeX export.",
};

export default function PaperDesignerPage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="flex h-64 items-center justify-center text-xs text-slate-400">
            Loading Question Paper Designer Studio...
          </div>
        }
      >
        <QuestionPaperDesignerView />
      </Suspense>
    </DashboardLayout>
  );
}

