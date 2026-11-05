import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { FeeStructureListView } from "@/components/finance/structure/FeeStructureListView";

export const metadata = {
  title: "Fee Structure Management — SchoolIQ",
  description: "Grade-wise fee structure configuration, installment plans, and late fee rules.",
};

export default function FeeStructurePage() {
  return (
    <DashboardLayout>
      <FeeStructureListView />
    </DashboardLayout>
  );
}

