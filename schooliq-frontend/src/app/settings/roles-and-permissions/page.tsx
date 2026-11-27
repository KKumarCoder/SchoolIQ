import { Metadata } from "next";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { SchoolUsersManagementView } from "@/components/settings/SchoolUsersManagementView";

export const metadata: Metadata = {
  title: "Roles & Permissions | SchoolIQ",
  description: "Manage tenant-isolated school staff accounts and role permissions.",
};

export default function RolesAndPermissionsPage() {
  return (
    <DashboardLayout>
      <SchoolUsersManagementView />
    </DashboardLayout>
  );
}

