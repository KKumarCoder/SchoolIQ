import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { SendAdmitCardView } from "@/components/examination/SendAdmitCardView";

export const metadata = {
  title: "Send Admit Card — SchoolIQ",
};

export default function SendAdmitCardPage() {
  return (
    <DashboardLayout>
      <div className="w-full max-w-[1440px] mx-auto px-3 sm:px-6 pt-4">
        <SendAdmitCardView />
      </div>
    </DashboardLayout>
  );
}
