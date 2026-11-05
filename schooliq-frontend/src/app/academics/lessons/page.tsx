import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { LessonPlanningView } from "@/components/academics/lessons/LessonPlanningView";

export const metadata = {
  title: "Lesson Planning — SchoolIQ",
  description: "Lesson plans, chapter topics, and learning standards.",
};

export default function LessonsAliasPage() {
  return (
    <DashboardLayout>
      <LessonPlanningView />
    </DashboardLayout>
  );
}

