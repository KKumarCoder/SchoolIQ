import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StudentAttendanceView } from "@/components/attendance/students/StudentAttendanceView";

export const metadata = {
  title: "Student Attendance Roll Call — SchoolIQ",
  description: "Daily homeroom roll-call, session tracking, bulk marking, and attendance status registry.",
};

export default function StudentAttendancePage() {
  return (
    <DashboardLayout>
      <StudentAttendanceView />
    </DashboardLayout>
  );
}

