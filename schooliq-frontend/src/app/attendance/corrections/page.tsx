import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AttendanceCorrectionsView } from "@/components/attendance/corrections/AttendanceCorrectionsView";

export const metadata = {
  title: "Attendance Corrections Workflow — SchoolIQ",
  description: "Audited rectification requests, attendance disputes, proxy corrections, and administrative ledger overrides.",
};

export default function AttendanceCorrectionsPage() {
  return (
    <DashboardLayout>
      <AttendanceCorrectionsView />
    </DashboardLayout>
  );
}

