import { Suspense } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { EmployeeMasterFormView } from "@/components/staff/EmployeeMasterFormView";

export const metadata = {
  title: "Employee Master — SchoolIQ",
  description: "Enterprise staff registration, service records, and HR profile management.",
};

export default function EmployeeMasterPage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="flex h-64 items-center justify-center text-xs text-slate-400">
            Loading employee master...
          </div>
        }
      >
        <EmployeeMasterFormView />
      </Suspense>
    </DashboardLayout>
  );
}

