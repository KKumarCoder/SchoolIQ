import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { FeeCollectionView } from "@/components/finance/collection/FeeCollectionView";

export const metadata = {
  title: "Fee Collections — SchoolIQ",
  description: "Real-time payment gateway, POS, UPI, cheque, and bank reconciliations.",
};

export default function CollectionsPage() {
  return (
    <DashboardLayout>
      <FeeCollectionView />
    </DashboardLayout>
  );
}

