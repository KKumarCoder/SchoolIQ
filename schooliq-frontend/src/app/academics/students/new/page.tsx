import { Suspense } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StudentRegistrationFormView } from "@/components/students/registration/StudentRegistrationFormView";

export const metadata = {
  title: "New Student Registration — SchoolIQ",
  description: "Enroll and register a new student or onboard an approved candidate from Admissions CRM.",
};

export default function StudentRegistrationPage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="flex h-64 items-center justify-center text-xs text-slate-400">
            Loading student registration form...
          </div>
        }
      >
        <StudentRegistrationFormView />
      </Suspense>
    </DashboardLayout>
  );
}

