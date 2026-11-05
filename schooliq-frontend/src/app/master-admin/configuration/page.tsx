import { Metadata } from "next";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PlatformConfigurationView } from "@/components/master-admin/configuration/PlatformConfigurationView";

export const metadata: Metadata = {
  title: "Platform Configuration | ANVAYROBO Master Console",
  description: "Global system parameters, biometric hardware endpoints, and gateway integrations.",
};

export default function MasterAdminConfigurationPage() {
  return (
    <DashboardLayout>
      <PlatformConfigurationView />
    </DashboardLayout>
  );
}
