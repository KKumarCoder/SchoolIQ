import { Suspense } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { OmrGeneratorView } from "@/components/examination/OmrGeneratorView";

export const metadata = {
  title: "Personalized OMR Sheet Generator — SchoolIQ",
  description:
    "Generate printable QR-secured A4 OMR answer sheets matched to student Paper Sets.",
};

export default function OmrGeneratorPage() {
  return (
    <DashboardLayout>
      <Suspense
        fallback={
          <div className="flex h-64 items-center justify-center text-xs text-slate-400">
            Loading Personalized OMR Generator...
          </div>
        }
      >
        <OmrGeneratorView />
      </Suspense>
    </DashboardLayout>
  );
}

