import { Metadata } from "next";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { SchoolAllocationView } from "@/components/master-admin/allocation/SchoolAllocationView";

export const metadata: Metadata = {
  title: "School Module Allocation | ANVAYROBO Master Console",
  description: "Granular school-wise ERP module entitlement and subscription plan presets.",
};

export default function MasterAdminAllocationPage() {
  return (
    <DashboardLayout>
      <SchoolAllocationView />
    </DashboardLayout>
  );
}
