import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PendingDuesView } from "@/components/finance/dues/PendingDuesView";

export const metadata = {
  title: "Pending Dues & Defaulters — SchoolIQ",
  description: "Monitor overdue installments, late fee accrual, and parental reminder dispatches.",
};

export default function PendingDuesPage() {
  return (
    <DashboardLayout>
      <PendingDuesView />
    </DashboardLayout>
  );
}

