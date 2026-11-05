import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { RefundManagementView } from "@/components/finance/refunds/RefundManagementView";

export const metadata = {
  title: "Fee Refunds & Caution Money — SchoolIQ",
  description: "Security deposit and caution money refunds with approval workflow.",
};

export default function RefundsPage() {
  return (
    <DashboardLayout>
      <RefundManagementView />
    </DashboardLayout>
  );
}

