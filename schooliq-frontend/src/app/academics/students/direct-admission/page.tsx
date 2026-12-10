import { Suspense } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StudentRegistrationFormView } from "@/components/students/registration/StudentRegistrationFormView";

export const metadata = {
  title: "Direct Admission & Immediate Enrollment — SchoolIQ",
  description: "One-step student admission with custom school class/house/transport inputs and live Student Master sync.",
};

export default function DirectAdmissionPage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="flex h-64 items-center justify-center text-xs text-slate-400">
            Loading direct admission form...
          </div>
        }
      >
        <StudentRegistrationFormView mode="direct" />
      </Suspense>
    </DashboardLayout>
  );
}
