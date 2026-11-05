import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AttendanceRegisterView } from "@/components/attendance/register/AttendanceRegisterView";

export const metadata = {
  title: "Monthly Attendance Register — SchoolIQ",
  description: "CBSE statutory monthly muster roll matrix, aggregated percentage calculations, and admit-card compliance.",
};

export default function AttendanceRegisterPage() {
  return (
    <DashboardLayout>
      <AttendanceRegisterView />
    </DashboardLayout>
  );
}

