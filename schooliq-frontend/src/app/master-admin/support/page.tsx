import { Metadata } from "next";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { SupportTicketsView } from "@/components/master-admin/support/SupportTicketsView";

export const metadata: Metadata = {
  title: "Support & Tickets | ANVAYROBO Master Console",
  description: "Customer support management, device troubleshooting, and SLA tracking.",
};

export default function MasterAdminSupportPage() {
  return (
    <DashboardLayout>
      <SupportTicketsView />
    </DashboardLayout>
  );
}
