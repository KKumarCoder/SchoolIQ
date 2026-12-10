import { DashboardLayout } from "@/components/layout/DashboardLayout";
import ExamBrandingSettingsView from "@/components/settings/ExamBrandingSettingsView";

export const metadata = {
  title: "Exam Branding & Result Card Settings — SchoolIQ",
  description:
    "Configure Olympiad logo, Exam Co-ordinator signature, and Official OMR Result Card branding.",
};

export default function ExamBrandingSettingsPage() {
  return (
    <DashboardLayout>
      <ExamBrandingSettingsView />
    </DashboardLayout>
  );
}
