import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PageContainer } from "@/components/layout/PageContainer";
import { AdmissionReportsView } from "@/components/admissions/reports/AdmissionReportsView";

export default function AdmissionReportsPage() {
  return (
    <DashboardLayout>
      <PageContainer>
        <AdmissionReportsView />
      </PageContainer>
    </DashboardLayout>
  );
}

