import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { FinanceReportsView } from "@/components/finance/reports/FinanceReportsView";

export const metadata = {
  title: "Finance Analytics & Reports — SchoolIQ",
  description: "Revenue forecasts, fee realization velocity, and expense breakdowns.",
};

export default function ReportsFinancePage() {
  return (
    <DashboardLayout>
      <FinanceReportsView />
    </DashboardLayout>
  );
}

