import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { DepartmentManagementView } from "@/components/staff/departments/DepartmentManagementView";

export const metadata = {
  title: "Department Management — SchoolIQ",
  description: "Academic and operational department hierarchy, HOD allocations, and staff distribution.",
};

export default function DepartmentsPage() {
  return (
    <DashboardLayout>
      <DepartmentManagementView />
    </DashboardLayout>
  );
}

