import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StudentIdCardView } from "@/components/students/idcard/StudentIdCardView";
import { MOCK_STUDENTS } from "@/data/students/mockData";

export function generateStaticParams() {
  return MOCK_STUDENTS.map((s) => ({
    id: s.id,
  }));
}

export const metadata = {
  title: "Student ID Card — SchoolIQ",
  description: "Printable student identity card with permanent admission record",
};

export default async function StudentIdCardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const student =
    MOCK_STUDENTS.find((s) => s.id === id) || MOCK_STUDENTS[0];

  return (
    <DashboardLayout>
      <StudentIdCardView student={student} />
    </DashboardLayout>
  );
}

