import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AttendanceDashboardView } from "@/components/attendance/dashboard/AttendanceDashboardView";

export const metadata = {
  title: "Attendance Command Center — SchoolIQ",
  description: "Real-time biometric headcount telemetry, student and staff attendance analytics, and CBSE SARAS compliance.",
};

export default function AttendancePage() {
  return (
    <DashboardLayout>
      <AttendanceDashboardView />
    </DashboardLayout>
  );
}

