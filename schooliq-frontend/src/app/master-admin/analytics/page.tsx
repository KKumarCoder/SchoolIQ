import { Metadata } from "next";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { PlatformAnalyticsView } from "@/components/master-admin/analytics/PlatformAnalyticsView";

export const metadata: Metadata = {
  title: "Reports & Analytics | ANVAYROBO Master Console",
  description: "Platform-wide usage, school growth, and module adoption reporting.",
};

export default function MasterAdminAnalyticsPage() {
  return (
    <DashboardLayout>
      <PlatformAnalyticsView />
    </DashboardLayout>
  );
}
