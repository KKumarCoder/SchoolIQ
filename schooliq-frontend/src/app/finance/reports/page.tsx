import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { FinanceReportsView } from "@/components/finance/reports/FinanceReportsView";

export const metadata = {
  title: "Finance Reports & Statements — SchoolIQ",
  description: "Audited financial statements, daily cashier reconciliation, and defaulter schedules.",
};

export default function FinanceReportsPage() {
  return (
    <DashboardLayout>
      <FinanceReportsView />
    </DashboardLayout>
  );
}

