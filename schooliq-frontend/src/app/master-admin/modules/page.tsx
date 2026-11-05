import { Metadata } from "next";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ModuleManagementView } from "@/components/master-admin/modules/ModuleManagementView";

export const metadata: Metadata = {
  title: "Module Management (Platform Library) | ANVAYROBO Master Console",
  description: "Central reusable module catalog, version lifecycle, and hardware specifications.",
};

export default function MasterAdminModulesPage() {
  return (
    <DashboardLayout>
      <ModuleManagementView />
    </DashboardLayout>
  );
}
