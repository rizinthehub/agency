import {
  getAgentById,
  getAgentRolesById,
  getAgentGroupsById,
  listRoles,
  listGroups,
} from "@/lib/agency";
import { getAudit } from "@/lib/audit";
import { getRequiredScopes, AGENCY_SCOPES } from "@/lib/agent-scopes";
import { AgentAuthorityClient } from "./agent-detail-client";

export const dynamic = "force-dynamic";

export default async function AgentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const agent = await getAgentById(id);
  const agentClientId = (agent as { clientId?: string }).clientId;

  const [roles, groups, allRoles, allGroups, audit, requiredScopes] = await Promise.all([
    getAgentRolesById(id),
    getAgentGroupsById(id),
    listRoles(),
    listGroups(),
    getAudit(),
    getRequiredScopes(agentClientId ?? ""),
  ]);

  const name = (agent.attributes?.name as string) ?? agent.id;
  const statusValue = agent.status?.value ?? "UNKNOWN";

  // M5: surface this agent's recent access decisions (scoped to its client_id).
  const scopedAudit = audit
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
      audit={scopedAudit}
      agentClientId={agentClientId ?? ""}
      availableScopes={AGENCY_SCOPES as unknown as string[]}
      requiredScopes={requiredScopes}
    />
  );
}