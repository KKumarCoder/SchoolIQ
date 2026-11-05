import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StaffDocumentsView } from "@/components/staff/documents/StaffDocumentsView";

export const metadata = {
  title: "Staff Documents Locker — SchoolIQ",
  description: "Secure digital repository for verified KYC proofs, academic transcripts, and contracts.",
};

export default function StaffDocumentsPage() {
  return (
    <DashboardLayout>
      <StaffDocumentsView />
    </DashboardLayout>
  );
}

