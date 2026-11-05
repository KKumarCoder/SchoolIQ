import { Suspense } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { FeeCollectionFormView } from "@/components/finance/FeeCollectionFormView";

export const metadata = {
  title: "Fee Collection Counter — SchoolIQ",
  description: "Fast cashier fee collection terminal, invoice settlement, and UPI QR receipt generator.",
};

export default function FeeCollectionPage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="flex h-64 items-center justify-center text-xs text-slate-400">
            Loading fee collection counter...
          </div>
        }
      >
        <FeeCollectionFormView />
      </Suspense>
    </DashboardLayout>
  );
}

