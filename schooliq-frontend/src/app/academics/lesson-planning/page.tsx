import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { LessonPlanningView } from "@/components/academics/lessons/LessonPlanningView";

export const metadata = {
  title: "Lesson Planning & AI Curriculum Hub — SchoolIQ",
  description:
    "AI-assisted competency-based lesson planning, Bloom's learning outcomes, and supervisory HOD review.",
};

export default function LessonPlanningPage() {
  return (
    <DashboardLayout>
      <LessonPlanningView />
    </DashboardLayout>
  );
}

