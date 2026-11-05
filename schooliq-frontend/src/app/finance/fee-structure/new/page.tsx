import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { FeeStructureFormView } from "@/components/finance/structure/FeeStructureFormView";

export const metadata = {
  title: "Create Fee Structure — SchoolIQ",
  description: "Configure grade-wise fee heads, quarterly installments, and institutional penalty rules.",
};

export default function NewFeeStructurePage() {
  return (
    <DashboardLayout>
      <FeeStructureFormView />
    </DashboardLayout>
  );
}

