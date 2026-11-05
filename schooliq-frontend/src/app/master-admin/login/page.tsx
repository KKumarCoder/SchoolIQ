import { Metadata } from "next";
import { MasterAdminLoginView } from "@/components/auth/MasterAdminLoginView";

export const metadata: Metadata = {
  title: "Master Admin Console Login | SchoolIQ by ANVAYROBO",
  description:
    "Super Admin Platform Central Command authentication portal for multi-tenant provisioning, system configuration, and master access.",
};

export default function MasterAdminLoginPage() {
  return <MasterAdminLoginView />;
}

