import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StaffDirectoryView } from "@/components/staff/directory/StaffDirectoryView";

export const metadata = {
  title: "Teachers & Academic Faculty — SchoolIQ",
  description: "Academic faculty roster and subject allocations linked to single employee identity.",
};

export default function TeachersPage() {
  return (
    <DashboardLayout>
      <StaffDirectoryView />
    </DashboardLayout>
  );
}

