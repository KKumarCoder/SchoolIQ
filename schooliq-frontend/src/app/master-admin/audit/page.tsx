import { Metadata } from "next";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AuditLogsView } from "@/components/master-admin/audit/AuditLogsView";

export const metadata: Metadata = {
  title: "Audit Logs & Security | ANVAYROBO Master Console",
  description: "Platform-wide immutable audit trail, administrative actions, and security event monitoring.",
};

export default function MasterAdminAuditPage() {
  return (
    <DashboardLayout>
      <AuditLogsView />
    </DashboardLayout>
  );
}
