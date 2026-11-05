import { Metadata } from "next";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { UserCredentialsView } from "@/components/master-admin/credentials/UserCredentialsView";

export const metadata: Metadata = {
  title: "Role & Credentials Vault | SchoolIQ Master Admin",
  description:
    "Centralized role assignment, multi-tenant user credential management, login IDs, and secure password provisioning.",
};

export default function UserCredentialsPage() {
  return (
    <DashboardLayout>
      <UserCredentialsView />
    </DashboardLayout>
  );
}

