import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { LeaveManagementView } from "@/components/staff/leaves/LeaveManagementView";

export const metadata = {
  title: "Leave Management — SchoolIQ",
  description: "Faculty leave approvals, balance tracking, and substitute teacher scheduling.",
};

export default function LeaveManagementPage() {
  return (
    <DashboardLayout>
      <LeaveManagementView />
    </DashboardLayout>
  );
}

