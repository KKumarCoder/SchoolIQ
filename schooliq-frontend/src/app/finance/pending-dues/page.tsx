import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PendingDuesView } from "@/components/finance/dues/PendingDuesView";

export const metadata = {
  title: "Pending Dues — SchoolIQ",
  description: "Defaulter reports, automated payment notices, and installment aging.",
};

export default function SidebarPendingDuesPage() {
  return (
    <DashboardLayout>
      <PendingDuesView />
    </DashboardLayout>
  );
}

