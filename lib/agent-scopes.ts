/**
 * M7: per-agent scope policy.
 *
 * The agency decides, per agent, which OAuth scopes that agent's token must present to
 * the protected resource server. The resource server enforces this on every request
 * (see lib/access-policy + the records route). The policy is stored server-side in
 * `.data/agent-scopes.json` so it survives restarts and is independent of the live
 * ThunderID tenant. Set AGENT_SCOPES_FILE to point it elsewhere (also used by tests).
 */
import { promises as fs } from "fs";
import path from "path";

// The universe of scopes the agency can grant. Extend as the resource server grows.
export const AGENCY_SCOPES = [
  "agency:records:read",
  "agency:records:write",
  "agency:records:admin",
] as const;

export type AgencyScope = (typeof AGENCY_SCOPES)[number];

type ScopeStore = Record<string, string[]>; // clientId -> required scopes

const SCOPES_FILE = process.env.AGENT_SCOPES_FILE
  ? path.resolve(process.env.AGENT_SCOPES_FILE)
  : path.join(process.cwd(), ".data", "agent-scopes.json");

const VALID = new Set<string>(AGENCY_SCOPES);

async function readAll(): Promise<ScopeStore> {
  try {
    const raw = await fs.readFile(SCOPES_FILE, "utf8");
    return JSON.parse(raw) as ScopeStore;
  } catch {
    return {};
  }
}

/**
 * Required scopes for an agent, keyed by its OAuth `client_id`. An empty array means
 * "no per-agent requirement" — the resource server then falls back to the global
 * REQUIRED_SCOPE env (if set) or allows any active agent.
 */
export async function getRequiredScopes(clientId: string): Promise<string[]> {
  if (!clientId) return [];
  const store = await readAll();
  return store[clientId] ?? [];
}

/** Persist the required scopes for an agent. Pass [] to clear (rely on global env default). */
export async function setRequiredScopes(clientId: string, scopes: string[]): Promise<void> {
  const store = await readAll();
  const clean = Array.from(new Set(scopes.filter((s) => VALID.has(s))));
  if (clean.length === 0) {
    delete store[clientId];
  } else {
    store[clientId] = clean;
  }
  await fs.mkdir(path.dirname(SCOPES_FILE), { recursive: true });
  await fs.writeFile(SCOPES_FILE, JSON.stringify(store, null, 2), "utf8");
}