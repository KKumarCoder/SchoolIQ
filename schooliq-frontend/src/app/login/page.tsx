import { Metadata } from "next";
import { SchoolLoginView } from "@/components/auth/SchoolLoginView";

export const metadata: Metadata = {
  title: "School Login Portal | SchoolIQ by ANVAYROBO",
  description:
    "Secure multi-tenant login portal for schools, principals, administrators, teachers, and staff members.",
};

export default function LoginPage() {
  return <SchoolLoginView />;
}

