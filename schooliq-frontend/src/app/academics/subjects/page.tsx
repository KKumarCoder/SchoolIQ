import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { SubjectsCurriculumView } from "@/components/academics/curriculum/SubjectsCurriculumView";

export const metadata = {
  title: "Subject Directory & Syllabus — SchoolIQ",
  description: "Core, elective, and vocational subjects mapping with theory/practical breakdowns.",
};

export default function SubjectsPage() {
  return (
    <DashboardLayout>
      <SubjectsCurriculumView />
    </DashboardLayout>
  );
}

