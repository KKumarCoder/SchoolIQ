import { Metadata } from "next";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { NotificationSettingsPanel } from "@/components/notifications/NotificationSettingsPanel";

export const metadata: Metadata = {
  title: "Email Notification Center | ANVAYROBO Master Console",
  description:
    "Platform-wide email notification preferences, custom alert recipients, and Resend delivery audit logs.",
};

export default function MasterAdminNotificationsPage() {
  return (
    <DashboardLayout>
      <NotificationSettingsPanel mode="MASTER" />
    </DashboardLayout>
  );
}

