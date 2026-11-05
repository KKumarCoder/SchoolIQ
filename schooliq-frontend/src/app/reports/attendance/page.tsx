import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AttendanceReportsView } from "@/components/attendance/reports/AttendanceReportsView";

export const metadata = {
  title: "Attendance Analytics — SchoolIQ",
  description: "Chronic absenteeism warnings, heatmaps, seasonal attendance drop alerts, and CBSE reports.",
};

export default function ReportsAttendancePage() {
  return (
    <DashboardLayout>
      <AttendanceReportsView />
    </DashboardLayout>
  );
}

