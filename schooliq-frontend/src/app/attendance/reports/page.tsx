import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AttendanceReportsView } from "@/components/attendance/reports/AttendanceReportsView";

export const metadata = {
  title: "Attendance Analytics & Statutory Reports — SchoolIQ",
  description: "CBSE SARAS audit certificates, monthly muster rolls, biometric swipe reconciliation, and loss-of-pay summaries.",
};

export default function AttendanceReportsPage() {
  return (
    <DashboardLayout>
      <AttendanceReportsView />
    </DashboardLayout>
  );
}

