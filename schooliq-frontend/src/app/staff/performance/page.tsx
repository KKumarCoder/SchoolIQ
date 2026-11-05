import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PerformanceManagementView } from "@/components/staff/performance/PerformanceManagementView";

export const metadata = {
  title: "Faculty Performance & Appraisals — SchoolIQ",
  description: "Annual appraisals, curriculum completion metrics, and increment recommendations.",
};

export default function PerformancePage() {
  return (
    <DashboardLayout>
      <PerformanceManagementView />
    </DashboardLayout>
  );
}

