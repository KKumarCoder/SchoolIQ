import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AttendanceSettingsView } from "@/components/attendance/settings/AttendanceSettingsView";

export const metadata = {
  title: "Attendance Rules & Settings — SchoolIQ",
  description: "Institutional compliance thresholds, biometric sync schedules, late grace periods, and automated notification triggers.",
};

export default function AttendanceSettingsPage() {
  return (
    <DashboardLayout>
      <AttendanceSettingsView />
    </DashboardLayout>
  );
}

