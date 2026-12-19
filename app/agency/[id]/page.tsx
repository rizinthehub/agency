import {
  getAgentById,
  getAgentRolesById,
  getAgentGroupsById,
  listRoles,
  listGroups,
} from "@/lib/agency";
import { getAudit } from "@/lib/audit";
import { AgentAuthorityClient } from "./agent-detail-client";

export const dynamic = "force-dynamic";

export default async function AgentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [agent, roles, groups, allRoles, allGroups] = await Promise.all([
    getAgentById(id),
    getAgentRolesById(id),
    getAgentGroupsById(id),
    listRoles(),
    listGroups(),
  ]);

  const name = (agent.attributes?.name as string) ?? agent.id;
  const statusValue = agent.status?.value ?? "UNKNOWN";
  const agentClientId = (agent as { clientId?: string }).clientId;

  // M5: surface this agent's recent access decisions (scoped to its client_id).
  const audit = (await getAudit())
    .filter((e) => !agentClientId || e.agent === agentClientId)
    .slice(0, 20);

  return (
    <AgentAuthorityClient
      agentId={id}
      name={name}
      status={statusValue}
      type={agent.type}
      roles={roles}
      groups={groups}
      allRoles={allRoles}
      allGroups={allGroups}
      audit={audit}
    />
  );
}