import { Metadata } from "next";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { SubscriptionPlansView } from "@/components/master-admin/plans/SubscriptionPlansView";

export const metadata: Metadata = {
  title: "Subscription & Plans | ANVAYROBO Master Console",
  description: "Platform billing tiers, pricing structures, and school subscription management.",
};

export default function MasterAdminPlansPage() {
  return (
    <DashboardLayout>
      <SubscriptionPlansView />
    </DashboardLayout>
  );
}
