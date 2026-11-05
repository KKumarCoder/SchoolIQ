import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PageContainer } from "@/components/layout/PageContainer";
import { FollowUpsManagementView } from "@/components/admissions/followups/FollowUpsManagementView";

export default function FollowUpsPage() {
  return (
    <DashboardLayout>
      <PageContainer>
        <FollowUpsManagementView />
      </PageContainer>
    </DashboardLayout>
  );
}

