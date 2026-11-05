import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { FeeReceiptsView } from "@/components/finance/receipts/FeeReceiptsView";

export const metadata = {
  title: "Fee Receipts Repository — SchoolIQ",
  description: "Search, audit, preview, and print official institutional payment vouchers.",
};

export default function FeeReceiptsPage() {
  return (
    <DashboardLayout>
      <FeeReceiptsView />
    </DashboardLayout>
  );
}

