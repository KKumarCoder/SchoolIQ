import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PageContainer } from "@/components/layout/PageContainer";
import { EnquiryDetailsView } from "@/components/admissions/enquiries/EnquiryDetailsView";

export default function EnquiryDetailsPage() {
  return (
    <DashboardLayout>
      <PageContainer>
        <EnquiryDetailsView />
      </PageContainer>
    </DashboardLayout>
  );
}

