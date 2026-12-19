"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  grantRole,
  revokeRole,
  addAgentToGroup,
  removeAgentFromGroup,
  regenerateAgentSecretById,
  suspendAgentById,
  unsuspendAgentById,
  fireAgent,
} from "@/lib/agency";
import { runAgentWorker, type WorkerResult } from "@/lib/agent-token";
import { setRequiredScopes } from "@/lib/agent-scopes";

function ids(formData: FormData) {
  const agentId = String(formData.get("agentId") ?? "").trim();
  const roleId = String(formData.get("roleId") ?? "").trim();
  const groupId = String(formData.get("groupId") ?? "").trim();
  return { agentId, roleId, groupId };
}

export async function grantRoleAction(formData: FormData) {
  const { agentId, roleId } = ids(formData);
  if (!agentId || !roleId) return;
  await grantRole(agentId, roleId);
  revalidatePath(`/agency/${agentId}`);
}

export async function revokeRoleAction(formData: FormData) {
  const { agentId, roleId } = ids(formData);
  if (!agentId || !roleId) return;
  await revokeRole(agentId, roleId);
  revalidatePath(`/agency/${agentId}`);
}

export async function addGroupAction(formData: FormData) {
  const { agentId, groupId } = ids(formData);
  if (!agentId || !groupId) return;
  await addAgentToGroup(agentId, groupId);
  revalidatePath(`/agency/${agentId}`);
}

export async function removeGroupAction(formData: FormData) {
  const { agentId, groupId } = ids(formData);
  if (!agentId || !groupId) return;
  await removeAgentFromGroup(agentId, groupId);
  revalidatePath(`/agency/${agentId}`);
}

export type SecretState = { clientSecret?: string; clientId?: string; error?: string };
export async function regenerateSecretAction(
  _prev: SecretState | null,
  formData: FormData,
): Promise<SecretState> {
  const agentId = String(formData.get("agentId") ?? "").trim();
  if (!agentId) return { error: "Missing agent id" };
  try {
    const { clientSecret, clientId } = await regenerateAgentSecretById(agentId);
    return { clientSecret, clientId };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Failed to regenerate secret" };
  }
}

/**
 * M3: dispatch the agent worker against the protected resource server and return the
 * raw outcome (status + parsed body) so the UI can show grant/deny immediately.
 */
export async function runAgentWorkerAction(
  _prev: WorkerResult | null,
  _formData: FormData,
): Promise<WorkerResult> {
  const recordId = process.env.AGENT_RECORD_ID ?? "demo-record";
  try {
    return await runAgentWorker(recordId, { method: "GET" });
  } catch (e) {
    return {
      ok: false,
      status: 0,
      data: null,
      error: e instanceof Error ? e.message : String(e),
    };
  }
}

/**
 * M4 kill-switch controls. Suspend / reactivate flip the agent's live status in
 * ThunderID; the protected resource server's introspection then rejects the agent on
 * the very next call. Firing is irreversible, so we navigate back to the roster.
 */
export async function suspendAgentAction(formData: FormData) {
  const agentId = String(formData.get("agentId") ?? "").trim();
  if (!agentId) return;
  await suspendAgentById(agentId);
  revalidatePath(`/agency/${agentId}`);
}

export async function unsuspendAgentAction(formData: FormData) {
  const agentId = String(formData.get("agentId") ?? "").trim();
  if (!agentId) return;
  await unsuspendAgentById(agentId);
  revalidatePath(`/agency/${agentId}`);
}

export async function fireAgentAction(formData: FormData) {
  const agentId = String(formData.get("agentId") ?? "").trim();
  if (!agentId) return;
  await fireAgent(agentId);
  redirect("/agency");
}

/**
 * M7: persist the per-agent required-scopes policy (the scopes this agent's token must
 * present). Keyed by the agent's OAuth client_id so the resource server can look it up
 * from the introspection result. Pass no scopes to clear back to the global default.
 */
export async function setAgentScopesAction(formData: FormData) {
  const agentId = String(formData.get("agentId") ?? "").trim();
  const clientId = String(formData.get("clientId") ?? "").trim();
  if (!agentId || !clientId) return;
  const scopes = formData.getAll("scopes").map(String).filter(Boolean);
  await setRequiredScopes(clientId, scopes);
  revalidatePath(`/agency/${agentId}`);
}