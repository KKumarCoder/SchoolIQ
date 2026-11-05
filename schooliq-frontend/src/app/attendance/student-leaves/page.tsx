import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StudentLeavesView } from "@/components/attendance/leaves/StudentLeavesView";

export const metadata = {
  title: "Student Leave Management — SchoolIQ",
  description: "Review, approve, and sanction student leave applications with parental verification & attendance ledger sync.",
};

export default function StudentLeavesPage() {
  return (
    <DashboardLayout>
      <StudentLeavesView />
    </DashboardLayout>
  );
}

