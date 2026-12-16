/**
 * Agent worker client (M3).
 *
 * The "agent worker" is an autonomous client that authenticates with ITS OWN
 * ThunderID OAuth client credentials — the client_id + client_secret surfaced by
 * the agency app's "Regenerate secret" action (rotate-secret). It obtains an access
 * token via the `client_credentials` grant (RFC 6749 §4.4) and calls the protected
 * resource server with that bearer token.
 *
 * This uses only real OAuth2 endpoints; no token is faked or hard-coded.
 */
const BASE_URL = process.env.NEXT_PUBLIC_THUNDERID_BASE_URL;
const OU_ID = process.env.THUNDERID_OU_ID;

export type WorkerResult = {
  ok: boolean;
  status: number;
  data: unknown;
  error?: string;
  step?: string;
};

/** Token endpoint for the agent's organization unit. */
function tokenUrl(): string {
  const base = (BASE_URL ?? "").replace(/\/+$/, "");
  const ou = (OU_ID ?? "").replace(/^\/+|\/+$/g, "");
  return `${base}/ou/${ou}/oauth2/token`;
}

/**
 * Acquire an agent access token via client_credentials, authenticating with the
 * agent's own client_id + client_secret (HTTP Basic, per RFC 6749).
 */
export async function getAgentAccessToken(): Promise<string> {
  const clientId = process.env.AGENT_CLIENT_ID;
  const clientSecret = process.env.AGENT_CLIENT_SECRET;

  if (!BASE_URL || !OU_ID) {
    throw new Error("NEXT_PUBLIC_THUNDERID_BASE_URL and THUNDERID_OU_ID must be set.");
  }
  if (!clientId || !clientSecret) {
    throw new Error(
      "AGENT_CLIENT_ID and AGENT_CLIENT_SECRET must be set. Get them from the agent's " +
        "'Regenerate secret' action in the app and put them in .env.local.",
    );
  }

  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const body = new URLSearchParams({ grant_type: "client_credentials" });
  if (process.env.AGENT_SCOPE) body.set("scope", process.env.AGENT_SCOPE);

  const res = await fetch(tokenUrl(), {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${basic}`,
    },
    body: body.toString(),
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Agent token request failed (${res.status}): ${text}`);
  }

  const json = (await res.json()) as { access_token?: string };
  if (!json.access_token) {
    throw new Error("Agent token response did not include an access_token.");
  }
  return json.access_token;
}

/**
 * End-to-end run of the agent worker: get a token, then call the protected record
 * resource. Works both from a server action (in-app button) and documents the same
 * flow used by the standalone `agent-worker.mjs`.
 */
export async function runAgentWorker(
  recordId: string,
  opts: { method?: "GET" | "PUT"; payload?: unknown } = {},
): Promise<WorkerResult> {
  const token = await getAgentAccessToken();

  const appBase = (process.env.APP_BASE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
  const url = `${appBase}/api/records/${recordId}`;
  const method = opts.method ?? "GET";

  const res = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: method === "PUT" && opts.payload != null ? JSON.stringify(opts.payload) : undefined,
    cache: "no-store",
  });

  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  return { ok: res.ok, status: res.status, data };
}