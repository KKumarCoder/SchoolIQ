import { Metadata } from "next";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { MasterAdminDashboardView } from "@/components/master-admin/MasterAdminDashboardView";

export const metadata: Metadata = {
  title: "SaaS Master Console | SchoolIQ by ANVAYROBO",
  description:
    "Centralized multi-tenant school onboarding, granular module licensing, biometric hardware, and role credential management.",
};

export default function MasterAdminPage() {
  return (
    <DashboardLayout>
      <MasterAdminDashboardView />
    </DashboardLayout>
  );
}
