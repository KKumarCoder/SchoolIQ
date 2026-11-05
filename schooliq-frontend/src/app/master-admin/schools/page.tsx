import { Metadata } from "next";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { SchoolManagementView } from "@/components/master-admin/schools/SchoolManagementView";

export const metadata: Metadata = {
  title: "School Management | ANVAYROBO Master Console",
  description: "Multi-tenant school directory, branch configuration, and operational status controls.",
};

export default function MasterAdminSchoolsPage() {
  return (
    <DashboardLayout>
      <SchoolManagementView />
    </DashboardLayout>
  );
}
