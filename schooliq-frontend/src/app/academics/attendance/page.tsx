import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AttendanceDashboardView } from "@/components/attendance/dashboard/AttendanceDashboardView";

export const metadata = {
  title: "Academic Attendance — SchoolIQ",
  description: "Daily biometric, app, and RFID student & teacher attendance tracking.",
};

export default function AcademicsAttendancePage() {
  return (
    <DashboardLayout>
      <AttendanceDashboardView />
    </DashboardLayout>
  );
}

