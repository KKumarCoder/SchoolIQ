import { Metadata } from "next";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { UserCredentialsView } from "@/components/master-admin/credentials/UserCredentialsView";

export const metadata: Metadata = {
  title: "User & Role Management | ANVAYROBO Master Console",
  description: "Platform internal staff roles, RBAC permissions, and school administrator credential vault.",
};

export default function MasterAdminUsersPage() {
  return (
    <DashboardLayout>
      <UserCredentialsView />
    </DashboardLayout>
  );
}
