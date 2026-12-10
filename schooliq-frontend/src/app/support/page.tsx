import { Metadata } from "next";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { SchoolSupportView } from "@/components/support/SchoolSupportView";

export const metadata: Metadata = {
  title: "Support & Issue Chat | SchoolIQ by ANVAYROBO",
  description:
    "Raise school issues and chat live with ANVAYROBO platform administrators.",
};

export default function SchoolSupportPage() {
  return (
    <DashboardLayout>
      <SchoolSupportView />
    </DashboardLayout>
  );
}

