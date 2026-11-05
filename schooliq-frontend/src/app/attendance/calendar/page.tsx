import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AttendanceCalendarView } from "@/components/attendance/calendar/AttendanceCalendarView";

export const metadata = {
  title: "Attendance Calendar — SchoolIQ",
  description: "Institutional attendance calendar, holiday schedule, working days registry, and day-by-day telemetry.",
};

export default function AttendanceCalendarPage() {
  return (
    <DashboardLayout>
      <AttendanceCalendarView />
    </DashboardLayout>
  );
}

