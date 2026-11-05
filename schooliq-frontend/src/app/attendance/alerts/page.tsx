import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AttendanceAlertsView } from "@/components/attendance/alerts/AttendanceAlertsView";

export const metadata = {
  title: "Early Warning Attendance Alerts — SchoolIQ",
  description: "Automated statutory compliance engine, CBSE 75% admit card risk alarms, and chronic absenteeism detection.",
};

export default function AttendanceAlertsPage() {
  return (
    <DashboardLayout>
      <AttendanceAlertsView />
    </DashboardLayout>
  );
}

