import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ClassesSectionsView } from "@/components/academics/classes/ClassesSectionsView";

export const metadata = {
  title: "Classes & Sections Management — SchoolIQ",
  description:
    "Grade configurations, section capacities, student rosters, and Class Teacher allocations.",
};

export default function ClassesPage() {
  return (
    <DashboardLayout>
      <ClassesSectionsView />
    </DashboardLayout>
  );
}

