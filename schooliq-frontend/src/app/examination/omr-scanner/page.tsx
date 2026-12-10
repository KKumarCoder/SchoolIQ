import { Suspense } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { OmrScannerView } from "@/components/examination/OmrScannerView";

export const metadata = {
  title: "OMR Scanner & Vision Engine — SchoolIQ",
  description:
    "Upload PDF or camera OMR scans, align via OpenCV, inspect bubble detection confidence, and review flagged marks.",
};

export default function OmrScannerPage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="flex h-64 items-center justify-center text-xs text-slate-400">
            Loading OMR Scanner Dashboard...
          </div>
        }
      >
        <OmrScannerView />
      </Suspense>
    </DashboardLayout>
  );
}
