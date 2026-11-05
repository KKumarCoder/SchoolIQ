import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PageContainer } from "@/components/layout/PageContainer";
import { ApplicationsListView } from "@/components/admissions/applications/ApplicationsListView";

export default function ApplicationsPage() {
  return (
    <DashboardLayout>
      <PageContainer>
        <ApplicationsListView />
      </PageContainer>
    </DashboardLayout>
  );
}

