import { Suspense } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { TeacherTimetableView } from "@/components/staff/timetable/TeacherTimetableView";

export const metadata = {
  title: "Teacher Timetable & Schedule — SchoolIQ",
  description: "Educator class schedules, room allocations, and free-period supervision planning.",
};

export default function TeacherTimetablePage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="flex h-64 items-center justify-center text-xs text-slate-400">
            Loading master faculty timetable...
          </div>
        }
      >
        <TeacherTimetableView />
      </Suspense>
    </DashboardLayout>
  );
}

