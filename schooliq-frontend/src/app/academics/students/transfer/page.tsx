import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StudentTransferView } from "@/components/students/transfer/StudentTransferView";

export const metadata = {
  title: "Transfer Certificate & Withdrawal — SchoolIQ",
  description: "Official Transfer Certificate issuance and student withdrawal management",
};

export default function StudentTransferPage() {
  return (
    <DashboardLayout>
      <StudentTransferView />
    </DashboardLayout>
  );
}

