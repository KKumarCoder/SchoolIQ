import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ClassesSectionsView } from "@/components/academics/classes/ClassesSectionsView";

export const metadata = {
  title: "Section Management & Roster — SchoolIQ",
  description: "Section capacities, classroom numbers, and Class Teacher allocations.",
};

export default function SectionsPage() {
  return (
    <DashboardLayout>
      <ClassesSectionsView />
    </DashboardLayout>
  );
}

