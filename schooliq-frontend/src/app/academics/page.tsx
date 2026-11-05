import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AcademicDashboardView } from "@/components/academics/dashboard/AcademicDashboardView";

export const metadata = {
  title: "Academic Command Center — SchoolIQ",
  description:
    "Curriculum orchestration, class hierarchy, faculty allocations, and master schedule intelligence for Session 2026-2027.",
};

export default function AcademicDashboardPage() {
  return (
    <DashboardLayout>
      <AcademicDashboardView />
    </DashboardLayout>
  );
}

