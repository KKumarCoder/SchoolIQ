import { Suspense } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { DirectAdmissionFormView } from "@/components/students/direct-admission/DirectAdmissionFormView";

export const metadata = {
  title: "Direct Admission & Immediate Enrollment — SchoolIQ",
  description: "One-step instant student enrollment with APAAR, PEN, UDISE+, Sibling intelligence, and house allotment.",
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
        <DirectAdmissionFormView />
      </Suspense>
    </DashboardLayout>
  );
}

