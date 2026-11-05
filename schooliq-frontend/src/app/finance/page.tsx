import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { FinanceDashboardView } from "@/components/finance/dashboard/FinanceDashboardView";

export const metadata = {
  title: "Finance & Fee Command Center — SchoolIQ",
  description: "Institutional revenue analytics, fee realization velocity, installment ledgers, and audit compliance.",
};

export default function FinanceOverviewPage() {
  return (
    <DashboardLayout>
      <FinanceDashboardView />
    </DashboardLayout>
  );
}

