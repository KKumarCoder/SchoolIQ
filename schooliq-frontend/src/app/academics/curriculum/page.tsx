import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { SubjectsCurriculumView } from "@/components/academics/curriculum/SubjectsCurriculumView";

export const metadata = {
  title: "Subjects & Curriculum Planning — SchoolIQ",
  description:
    "Curriculum architecture, syllabus chapter tracking, and HOD subject teacher allocations.",
};

export default function CurriculumPage() {
  return (
    <DashboardLayout>
      <SubjectsCurriculumView />
    </DashboardLayout>
  );
}

