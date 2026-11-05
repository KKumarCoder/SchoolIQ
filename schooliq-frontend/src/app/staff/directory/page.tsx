import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StaffDirectoryView } from "@/components/staff/directory/StaffDirectoryView";

export const metadata = {
  title: "Staff Directory — SchoolIQ",
  description: "Universal employee directory with single-identity records for teachers and school staff.",
};

export default function StaffDirectoryPage() {
  return (
    <DashboardLayout>
      <StaffDirectoryView />
    </DashboardLayout>
  );
}

