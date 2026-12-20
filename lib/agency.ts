import { thunderid } from "@thunderid/nextjs/server";
import {
  getAgents,
  getAgent,
  createAgent,
  deleteAgent,
  suspendAgent,
  unsuspendAgent,
  getAgentRoles,
  getAgentGroups,
  getRoles,
  getGroups,
  addRoleAssignments,
  removeRoleAssignments,
  addGroupMembers,
  removeGroupMembers,
  regenerateAgentSecret,
  type BasicAgent,
} from "@thunderid/javascript";
import { redirect } from "next/navigation";

/* Management API base: prefer an explicit override, else reuse the ThunderID base URL. */
const BASE_URL =
  process.env.THUNDERID_MANAGEMENT_URL ??
  process.env.NEXT_PUBLIC_THUNDERID_BASE_URL;

const PROJECT_ID = process.env.THUNDERID_PROJECT_ID;
const OU_ID = process.env.THUNDERID_OU_ID;
const AGENT_TYPE = process.env.THUNDERID_AGENT_TYPE ?? "default";

async function authHeaders(): Promise<Record<string, string>> {
  const tid = await thunderid();
  const sessionId = await tid.getSessionId();
  if (!sessionId) redirect("/signin");
  const token = await tid.getAccessToken(sessionId);
  return { Authorization: `Bearer ${token}` };
}

export type AgentSummary = BasicAgent;

export async function listAgents(): Promise<BasicAgent[]> {
  const headers = await authHeaders();
  const res = await getAgents({
    baseUrl: BASE_URL,
    ...(PROJECT_ID ? { projectId: PROJECT_ID } : { ouId: OU_ID }),
    limit: 100,
    headers,
  });
  return res?.agents ?? [];
}

export async function hireAgent(name: string, description?: string) {
  const headers = await authHeaders();
  return createAgent({
    baseUrl: BASE_URL,
    headers,
    payload: {
      attributes: { name },
      description,
      type: AGENT_TYPE,
      ...(PROJECT_ID ? { projectId: PROJECT_ID } : { ouId: OU_ID }),
    },
  });
}

export async function fireAgent(agentId: string) {
  const headers = await authHeaders();
  await deleteAgent({ baseUrl: BASE_URL, agentId, headers });
}

export async function suspendAgentById(agentId: string) {
  const headers = await authHeaders();
  await suspendAgent({ baseUrl: BASE_URL, agentId, headers });
}

export async function unsuspendAgentById(agentId: string) {
  const headers = await authHeaders();
  await unsuspendAgent({ baseUrl: BASE_URL, agentId, headers });
}

/* ---- scoped authority: roles & groups ---- */
export async function getAgentById(id: string) {
  const headers = await authHeaders();
  return getAgent({ baseUrl: BASE_URL, agentId: id, headers });
}

export async function getAgentRolesById(id: string): Promise<string[]> {
  const headers = await authHeaders();
  const res = await getAgentRoles({ baseUrl: BASE_URL, agentId: id, limit: 200, headers });
  return res?.roles ?? [];
}

export async function getAgentGroupsById(id: string) {
  const headers = await authHeaders();
  const res = await getAgentGroups({ baseUrl: BASE_URL, agentId: id, limit: 200, headers });
  return res?.groups ?? [];
}

export async function listRoles() {
  const headers = await authHeaders();
  const res = await getRoles({ baseUrl: BASE_URL, limit: 200, headers });
  return res?.roles ?? [];
}

export async function listGroups() {
  const headers = await authHeaders();
  const res = await getGroups({ baseUrl: BASE_URL, limit: 200, headers });
  return res?.groups ?? [];
}

export async function grantRole(agentId: string, roleId: string) {
  const headers = await authHeaders();
  await addRoleAssignments({
    baseUrl: BASE_URL,
    roleId,
    assignments: [{ id: agentId, type: "agent" as const }],
    headers,
  });
}

export async function revokeRole(agentId: string, roleId: string) {
  const headers = await authHeaders();
  await removeRoleAssignments({
    baseUrl: BASE_URL,
    roleId,
    assignments: [{ id: agentId, type: "agent" as const }],
    headers,
  });
}

export async function addAgentToGroup(agentId: string, groupId: string) {
  const headers = await authHeaders();
  await addGroupMembers({
    baseUrl: BASE_URL,
    groupId,
    members: [{ id: agentId, type: "agent" as const }],
    headers,
  });
}

export async function removeAgentFromGroup(agentId: string, groupId: string) {
  const headers = await authHeaders();
  await removeGroupMembers({
    baseUrl: BASE_URL,
    groupId,
    members: [{ id: agentId, type: "agent" as const }],
    headers,
  });
}

export async function regenerateAgentSecretById(agentId: string) {
  const headers = await authHeaders();
  const res = await regenerateAgentSecret({ baseUrl: BASE_URL, agentId, headers });
  return { clientSecret: res.clientSecret, clientId: res.agent.clientId };
}