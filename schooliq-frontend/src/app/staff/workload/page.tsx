import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { WorkloadAllocationView } from "@/components/staff/workload/WorkloadAllocationView";

export const metadata = {
  title: "Faculty Workload Allocation — SchoolIQ",
  description: "Curriculum period allocations, teaching hour caps, and educator capacity planning.",
};

export default function WorkloadPage() {
  return (
    <DashboardLayout>
      <WorkloadAllocationView />
    </DashboardLayout>
  );
}

