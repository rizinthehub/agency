import { thunderid } from "@thunderid/nextjs/server";
import {
  getAgents,
  createAgent,
  deleteAgent,
  suspendAgent,
  unsuspendAgent,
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
    projectId: PROJECT_ID,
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