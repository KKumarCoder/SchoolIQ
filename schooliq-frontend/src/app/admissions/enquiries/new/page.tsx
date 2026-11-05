import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PageContainer } from "@/components/layout/PageContainer";
import { NewEnquiryFormView } from "@/components/admissions/enquiries/NewEnquiryFormView";

export default function NewEnquiryPage() {
  return (
    <DashboardLayout>
      <PageContainer>
        <NewEnquiryFormView />
      </PageContainer>
    </DashboardLayout>
  );
}

