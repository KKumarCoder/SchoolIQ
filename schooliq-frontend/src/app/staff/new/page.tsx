import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StaffRegistrationWizardView } from "@/components/staff/registration/StaffRegistrationWizardView";

export const metadata = {
  title: "Onboard New Staff — SchoolIQ",
  description: "Enterprise multi-step employee onboarding and single-identity creation wizard.",
};

export default function NewStaffPage() {
  return (
    <DashboardLayout>
      <StaffRegistrationWizardView />
    </DashboardLayout>
  );
}

