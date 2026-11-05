import React, { Suspense } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PageContainer } from "@/components/layout/PageContainer";
import { NewApplicationWizardView } from "@/components/admissions/applications/NewApplicationWizardView";

export default function NewApplicationPage() {
  return (
    <DashboardLayout>
      <PageContainer>
        <Suspense
          fallback={
            <div className="py-12 text-center text-xs text-slate-400">
              Loading admission application form...
            </div>
          }
        >
          <NewApplicationWizardView />
        </Suspense>
      </PageContainer>
    </DashboardLayout>
  );
}
