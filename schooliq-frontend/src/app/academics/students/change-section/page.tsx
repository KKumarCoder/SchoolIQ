import { Suspense } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ChangeSectionFormView } from "@/components/students/section/ChangeSectionFormView";

export const metadata = {
  title: "Change Section & Batch Re-assignment — SchoolIQ",
  description: "Rapid student section transfer, bulk re-allocation, and automatic roll re-numbering.",
};

export default function ChangeSectionPage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="flex h-64 items-center justify-center text-xs text-slate-400">
            Loading section transfer module...
          </div>
        }
      >
        <ChangeSectionFormView />
      </Suspense>
    </DashboardLayout>
  );
}

