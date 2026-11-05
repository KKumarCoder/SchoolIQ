import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StudentPromotionView } from "@/components/students/promotion/StudentPromotionView";

export const metadata = {
  title: "Student Promotion Workflow — SchoolIQ",
  description: "Advance students across academic sessions and grade cohorts with permanent identity records",
};

export default function StudentPromotionPage() {
  return (
    <DashboardLayout>
      <StudentPromotionView />
    </DashboardLayout>
  );
}

