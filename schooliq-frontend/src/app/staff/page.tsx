import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { HrDashboardView } from "@/components/staff/dashboard/HrDashboardView";

export const metadata = {
  title: "Staff & HR Command Center — SchoolIQ",
  description: "Enterprise workforce intelligence, faculty allocations, attendance telemetry, and HR operations.",
};

export default function StaffDashboardPage() {
  return (
    <DashboardLayout>
      <HrDashboardView />
    </DashboardLayout>
  );
}

