import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PageContainer } from "@/components/layout/PageContainer";
import { AdmissionsOverviewView } from "@/components/admissions/overview/AdmissionsOverviewView";

export default function AdmissionsOverviewPage() {
  return (
    <DashboardLayout>
      <PageContainer>
        <AdmissionsOverviewView />
      </PageContainer>
    </DashboardLayout>
  );
}

