import { Metadata } from "next";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { SchoolRegistrationFormView } from "@/components/master-admin/registration/SchoolRegistrationFormView";

export const metadata: Metadata = {
  title: "Register New School | ANVAYROBO Master Console",
  description: "Enterprise institutional onboarding wizard, statutory affiliation, and admin credentials provisioning.",
};

export default function RegisterSchoolPage() {
  return (
    <DashboardLayout>
      <SchoolRegistrationFormView />
    </DashboardLayout>
  );
}
