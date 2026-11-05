import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { DesignationManagementView } from "@/components/staff/designations/DesignationManagementView";

export const metadata = {
  title: "Designation Management — SchoolIQ",
  description: "Faculty ranks, reporting hierarchy, grade levels, and open vacancies.",
};

export default function DesignationsPage() {
  return (
    <DashboardLayout>
      <DesignationManagementView />
    </DashboardLayout>
  );
}

