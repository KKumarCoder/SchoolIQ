import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PageContainer } from "@/components/layout/PageContainer";
import { AdmissionPipelineView } from "@/components/admissions/pipeline/AdmissionPipelineView";

export default function PipelinePage() {
  return (
    <DashboardLayout>
      <PageContainer maxWidth="full">
        <AdmissionPipelineView />
      </PageContainer>
    </DashboardLayout>
  );
}

