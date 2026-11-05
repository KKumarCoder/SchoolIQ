import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { EmployeeProfileView } from "@/components/staff/profile/EmployeeProfileView";
import { MOCK_EMPLOYEES } from "@/data/staff/mockData";

export function generateStaticParams() {
  return MOCK_EMPLOYEES.map((e) => ({
    id: e.id,
  }));
}

export const metadata = {
  title: "Employee Profile — SchoolIQ",
  description: "Comprehensive faculty dossier, academic duties, biometric compliance, and HR records.",
};

export default async function EmployeeProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <DashboardLayout>
      <EmployeeProfileView employeeId={id} />
    </DashboardLayout>
  );
}

