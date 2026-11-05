import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AcademicConfigurationView } from "@/components/academics/configuration/AcademicConfigurationView";

export const metadata = {
  title: "Academic Configuration & Sessions — SchoolIQ",
  description:
    "Manage academic sessions, evaluation terms, CBSE 9-point grading scales, and master bell schedules.",
};

export default function AcademicConfigurationPage() {
  return (
    <DashboardLayout>
      <AcademicConfigurationView />
    </DashboardLayout>
  );
}

