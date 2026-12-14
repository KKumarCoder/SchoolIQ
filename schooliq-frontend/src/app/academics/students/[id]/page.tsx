import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StudentProfilePageClient } from "@/components/students/profile/StudentProfilePageClient";

export const metadata = {
  title: "Student Profile — SchoolIQ",
  description:
    "Comprehensive student profile, permanent records, attendance, and academics",
};

export default async function StudentProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <DashboardLayout>
      <StudentProfilePageClient studentId={id} />
    </DashboardLayout>
  );
}
