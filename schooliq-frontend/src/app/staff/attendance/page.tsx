import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StaffAttendanceView } from "@/components/staff/attendance/StaffAttendanceView";

export const metadata = {
  title: "Staff Attendance — SchoolIQ",
  description: "Daily biometric swipe tracking, attendance register, and monthly compliance matrix.",
};

export default function StaffAttendancePage() {
  return (
    <DashboardLayout>
      <StaffAttendanceView />
    </DashboardLayout>
  );
}

