import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PageContainer } from "@/components/layout/PageContainer";
import { EnquiriesManagementView } from "@/components/admissions/enquiries/EnquiriesManagementView";

export default function EnquiriesPage() {
  return (
    <DashboardLayout>
      <PageContainer>
        <EnquiriesManagementView />
      </PageContainer>
    </DashboardLayout>
  );
}

