import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StaffAttendanceView } from "@/components/attendance/staff/StaffAttendanceView";

export const metadata = {
  title: "Staff Attendance & Biometrics — SchoolIQ",
  description: "Live RFID, facial recognition swipe logs, faculty muster roll, and duty hours reconciliation.",
};

export default function StaffAttendancePage() {
  return (
    <DashboardLayout>
      <StaffAttendanceView />
    </DashboardLayout>
  );
}

