import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { HomeworkAssignmentsView } from "@/components/academics/homework/HomeworkAssignmentsView";

export const metadata = {
  title: "Homework & Assignments Management — SchoolIQ",
  description:
    "Curate assignment worksheets, track student submission progress, and evaluate responses with teacher feedback.",
};

export default function HomeworkPage() {
  return (
    <DashboardLayout>
      <HomeworkAssignmentsView />
    </DashboardLayout>
  );
}

