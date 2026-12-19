import { getAudit } from "@/lib/audit";
import { AuditDashboardClient } from "./audit-dashboard-client";

export const dynamic = "force-dynamic";

export default async function AuditPage() {
  const entries = await getAudit();
  return <AuditDashboardClient entries={entries} />;
}