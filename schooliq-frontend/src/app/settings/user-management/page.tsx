import { Metadata } from "next";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { SchoolUsersManagementView } from "@/components/settings/SchoolUsersManagementView";

export const metadata: Metadata = {
  title: "User Management | SchoolIQ",
  description: "Manage school teachers, accountants, and staff user accounts.",
};

export default function UserManagementPage() {
  return (
    <DashboardLayout>
      <SchoolUsersManagementView />
    </DashboardLayout>
  );
}

