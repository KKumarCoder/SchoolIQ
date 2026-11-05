import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { FinanceSettingsView } from "@/components/finance/settings/FinanceSettingsView";

export const metadata = {
  title: "Finance Policy & Settings — SchoolIQ",
  description: "Receipt numbering, late fee fine parameters, grace periods, and payment mode configurations.",
};

export default function FinanceSettingsPage() {
  return (
    <DashboardLayout>
      <FinanceSettingsView />
    </DashboardLayout>
  );
}

