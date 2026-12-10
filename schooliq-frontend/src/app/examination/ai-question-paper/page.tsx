import { Suspense } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { QuestionPaperDesignerView } from "@/components/examination/QuestionPaperDesignerView";

export const metadata = {
  title: "Question Paper Studio — SchoolIQ",
  description: "Design board-style question papers with live A4 preview and PDF/LaTeX export.",
};

export default function AiQuestionPaperAliasPage() {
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

