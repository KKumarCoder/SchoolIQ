import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { FeeStructureListView } from "@/components/finance/structure/FeeStructureListView";

export const metadata = {
  title: "Fee Management — SchoolIQ",
  description: "Fee structures, fee heads, installment schedules, and policy rules.",
};

export default function FeeManagementPage() {
  return (
    <DashboardLayout>
      <FeeStructureListView />
    </DashboardLayout>
  );
}

