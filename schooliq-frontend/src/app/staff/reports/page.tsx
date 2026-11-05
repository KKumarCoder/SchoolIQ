import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { HrReportsView } from "@/components/staff/reports/HrReportsView";

export const metadata = {
  title: "HR & Compliance Reports — SchoolIQ",
  description: "Workforce demographics, STR ratio audits, punctuality reports, and attrition analytics.",
};

export default function HrReportsPage() {
  return (
    <DashboardLayout>
      <HrReportsView />
    </DashboardLayout>
  );
}

