import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PageContainer } from "@/components/layout/PageContainer";
import { DocumentVerificationView } from "@/components/admissions/verification/DocumentVerificationView";

export default function DocumentVerificationPage() {
  return (
    <DashboardLayout>
      <PageContainer>
        <DocumentVerificationView />
      </PageContainer>
    </DashboardLayout>
  );
}

