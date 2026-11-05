import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PageContainer } from "@/components/layout/PageContainer";
import { ConfirmedAdmissionsView } from "@/components/admissions/enrollment/ConfirmedAdmissionsView";

export default function ConfirmedAdmissionsAliasPage() {
  return (
    <DashboardLayout>
      <PageContainer>
        <ConfirmedAdmissionsView />
      </PageContainer>
    </DashboardLayout>
  );
}

