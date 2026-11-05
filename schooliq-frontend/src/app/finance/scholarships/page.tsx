import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ScholarshipsView } from "@/components/finance/scholarships/ScholarshipsView";

export const metadata = {
  title: "Scholarships & Fee Concessions — SchoolIQ",
  description: "Merit concessions, sibling discounts, and RTE fee subsidies management.",
};

export default function ScholarshipsPage() {
  return (
    <DashboardLayout>
      <ScholarshipsView />
    </DashboardLayout>
  );
}

