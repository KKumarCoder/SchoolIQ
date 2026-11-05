import { Metadata } from "next";
import { MasterAdminDashboardView } from "@/components/master-admin/MasterAdminDashboardView";

export const metadata: Metadata = {
  title: "Master Admin Console | SchoolIQ by ANVAYROBO",
  description:
    "Centralized SaaS administration, multi-tenant school onboarding, module licensing, and internal team management.",
};

export default function MasterAdminPage() {
  return <MasterAdminDashboardView />;
}
