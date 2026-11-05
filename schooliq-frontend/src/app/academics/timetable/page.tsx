import React, { Suspense } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { TimetableBuilderView } from "@/components/academics/timetable/TimetableBuilderView";

export const metadata = {
  title: "Timetable Management & Builder — SchoolIQ",
  description:
    "Master class timetable, faculty schedules, room assignments, and double-booking conflict detection.",
};

export default function TimetablePage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="p-8 text-center text-sm font-semibold text-slate-500 animate-pulse">
            Loading Timetable Matrix...
          </div>
        }
      >
        <TimetableBuilderView />
      </Suspense>
    </DashboardLayout>
  );
}

