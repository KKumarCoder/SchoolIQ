import { DashboardLayout } from "@/components/layout/DashboardLayout";
import OmrTeacherUploadView from "@/components/examination/OmrTeacherUploadView";

export const metadata = {
  title: "Teacher OMR Upload — SchoolIQ",
};

export default function OmrTeacherUploadPage() {
  return (
    <DashboardLayout>
      <OmrTeacherUploadView />
    </DashboardLayout>
  );
}

