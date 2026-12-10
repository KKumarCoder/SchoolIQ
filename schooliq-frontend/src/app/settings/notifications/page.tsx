import { Metadata } from "next";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { NotificationSettingsPanel } from "@/components/notifications/NotificationSettingsPanel";

export const metadata: Metadata = {
  title: "Email Notifications | SchoolIQ Settings",
  description:
    "Configure school email notification categories, recipient addresses, and verify delivery logs.",
};

export default function SchoolNotificationsPage() {
  return (
    <DashboardLayout>
      <NotificationSettingsPanel mode="SCHOOL" />
    </DashboardLayout>
  );
}

