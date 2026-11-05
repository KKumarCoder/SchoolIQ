import React, { Suspense } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AttendanceKioskView } from "@/components/attendance/kiosk/AttendanceKioskView";

export const metadata = {
  title: "Hardware Attendance Kiosk — SchoolIQ",
  description:
    "Real-time headcount kiosk for Posiflow Model T-6900 2D presentation scanner and Realtime Pro 304 Mini biometric face terminal.",
};

export default function AttendanceKioskPage() {
  return (
    <DashboardLayout>
      <Suspense fallback={<div className="p-8 text-center text-slate-500">Loading Kiosk Telemetry...</div>}>
        <AttendanceKioskView />
      </Suspense>
    </DashboardLayout>
  );
}

