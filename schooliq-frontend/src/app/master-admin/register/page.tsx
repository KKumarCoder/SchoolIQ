import { Metadata } from "next";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { SchoolRegistrationFormView } from "@/components/master-admin/registration/SchoolRegistrationFormView";

export const metadata: Metadata = {
  title: "School Onboarding & Registration | SchoolIQ Master Admin",
  description:
    "Institutional onboarding form, multi-tenant workspace provisioning, module access entitlements, and administrator credential creation.",
};

export default function SchoolRegistrationPage() {
  return (
    <DashboardLayout>
      <SchoolRegistrationFormView />
    </DashboardLayout>
  );
}

