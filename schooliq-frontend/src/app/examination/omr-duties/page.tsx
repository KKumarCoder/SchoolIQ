import { DashboardLayout } from "@/components/layout/DashboardLayout";
import OmrDutyManagerView from "@/components/examination/OmrDutyManagerView";

export const metadata = {
  title: "Teacher OMR Duty & Tracker — SchoolIQ",
};

export default function OmrDutiesPage() {
  return (
    <DashboardLayout>
      <OmrDutyManagerView />
    </DashboardLayout>
  );
}

