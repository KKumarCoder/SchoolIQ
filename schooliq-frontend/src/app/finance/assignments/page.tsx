import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { FeeAssignmentView } from "@/components/finance/assignments/FeeAssignmentView";

export const metadata = {
  title: "Student Fee Assignments — SchoolIQ",
  description: "Map fee structures to enrolled students, track ledgers, and manage sibling/merit scholarships.",
};

export default function FeeAssignmentsPage() {
  return (
    <DashboardLayout>
      <FeeAssignmentView />
    </DashboardLayout>
  );
}

