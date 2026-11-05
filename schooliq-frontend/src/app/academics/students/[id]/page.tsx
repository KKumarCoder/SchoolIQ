import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StudentProfileView } from "@/components/students/profile/StudentProfileView";
import { MOCK_STUDENTS } from "@/data/students/mockData";

export function generateStaticParams() {
  return MOCK_STUDENTS.map((s) => ({
    id: s.id,
  }));
}

export const metadata = {
  title: "Student Profile — SchoolIQ",
  description: "Comprehensive student profile, permanent records, attendance, and academics",
};

export default async function StudentProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const student =
    MOCK_STUDENTS.find((s) => s.id === id) || MOCK_STUDENTS[0];

  return (
    <DashboardLayout>
      <StudentProfileView student={student} />
    </DashboardLayout>
  );
}

