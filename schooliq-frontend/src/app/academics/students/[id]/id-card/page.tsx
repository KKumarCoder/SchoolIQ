import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StudentIdCardPageClient } from "@/components/students/idcard/StudentIdCardPageClient";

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

  return (
    <DashboardLayout>
      <StudentIdCardPageClient studentId={id} />
    </DashboardLayout>
  );
}
