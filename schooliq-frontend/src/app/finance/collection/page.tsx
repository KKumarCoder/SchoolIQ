import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { FeeCollectionView } from "@/components/finance/collection/FeeCollectionView";

export const metadata = {
  title: "Fee Collection Counter — SchoolIQ",
  description: "Real-time fee counter, student ledger search, partial installment settlement, and instant receipts.",
};

export default function FeeCollectionPage() {
  return (
    <DashboardLayout>
      <FeeCollectionView />
    </DashboardLayout>
  );
}

