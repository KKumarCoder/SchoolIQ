import { Suspense } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { FeeCollectionFormView } from "@/components/finance/FeeCollectionFormView";

export const metadata = {
  title: "Fee Management & Collection — SchoolIQ",
  description: "Enterprise school fee counter, receipt issuing, and financial ledger.",
};

export default function FeesIndexPage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="flex h-64 items-center justify-center text-xs text-slate-400">
            Loading fee collection...
          </div>
        }
      >
        <FeeCollectionFormView />
      </Suspense>
    </DashboardLayout>
  );
}

