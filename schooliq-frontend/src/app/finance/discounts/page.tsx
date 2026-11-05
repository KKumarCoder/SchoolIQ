import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ScholarshipsView } from "@/components/finance/scholarships/ScholarshipsView";

export const metadata = {
  title: "Fee Discounts & Concessions — SchoolIQ",
  description: "Percentage and fixed amount fee discounts, approval workflow, and history.",
};

export default function DiscountsPage() {
  return (
    <DashboardLayout>
      <ScholarshipsView />
    </DashboardLayout>
  );
}

