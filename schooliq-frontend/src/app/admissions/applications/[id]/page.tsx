import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PageContainer } from "@/components/layout/PageContainer";
import { ApplicationDetailsView } from "@/components/admissions/applications/ApplicationDetailsView";

export default function ApplicationDetailsPage() {
  return (
    <DashboardLayout>
      <PageContainer>
        <ApplicationDetailsView />
      </PageContainer>
    </DashboardLayout>
  );
}

