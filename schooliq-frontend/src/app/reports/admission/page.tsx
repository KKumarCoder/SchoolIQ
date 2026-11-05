import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PageContainer } from "@/components/layout/PageContainer";
import { AdmissionReportsView } from "@/components/admissions/reports/AdmissionReportsView";

export default function ReportsAdmissionAnalyticsPage() {
  return (
    <DashboardLayout>
      <PageContainer>
        <AdmissionReportsView />
      </PageContainer>
    </DashboardLayout>
  );
}

