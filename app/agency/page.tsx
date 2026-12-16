import { listAgents } from "@/lib/agency";
import { AgencyClient } from "./agency-client";

export const dynamic = "force-dynamic";

export default async function AgencyPage() {
  const agents = await listAgents();
  return <AgencyClient agents={agents} />;
}