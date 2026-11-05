import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { TransactionsView } from "@/components/finance/transactions/TransactionsView";

export const metadata = {
  title: "Payment Transactions History — SchoolIQ",
  description: "Chronological payment transaction logs, cashier entries, and settlement audit.",
};

export default function TransactionsPage() {
  return (
    <DashboardLayout>
      <TransactionsView />
    </DashboardLayout>
  );
}

