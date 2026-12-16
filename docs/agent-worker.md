# M3 — Protected Resource Server + Agent Worker

This milestone wires a real, ThunderID-verified protected resource into the agency
app and gives an autonomous **agent worker** a way to reach it.

## What was built

- `lib/resource-server.ts` — the OAuth client the resource server uses to verify
  agent tokens via **RFC 7662 token introspection** (`ThunderIDNext.introspectToken`,
  inherited from `@thunderid/node`). A suspended/revoked agent comes back
  `{ active: false }` in real time — this is the M4 kill switch.
- `lib/agent-token.ts` — the agent worker client. It authenticates with the agent's
  own `client_id` + `client_secret` (from "Regenerate secret") using the
  `client_credentials` grant, then calls the protected route.
- `lib/records.ts` — the protected record store (server-only JSON file).
- `app/api/records/[id]/route.ts` — the **protected resource server** (in-repo).
  Every request is introspected; `active:false` ⇒ `401`, wrong audience ⇒ `403`.
- `agent-worker.mjs` — a standalone, dependency-free worker you can run with `node`.
- A **"Run agent worker"** button on each agent's detail page (calls the same flow
  via a server action).

## Prerequisites (one-time ThunderID setup)

1. **Agent credentials.** In the app, open an agent → **Regenerate secret**. Copy the
   `client_id` and `client_secret` (shown once) into `.env.local` as
   `AGENT_CLIENT_ID` / `AGENT_CLIENT_SECRET`.
   - The agent's OAuth client must be allowed the **`client_credentials`** grant.
     If your tenant's personal-agent type does not include it, register a dedicated
     M2M "agent worker" OAuth client and use its credentials instead.
2. **Resource-server (introspecting) client.** Register an OAuth client that is
   authorized to introspect tokens (a "resource server" / M2M client) and put its
   `client_id` / `client_secret` in `RESOURCE_SERVER_CLIENT_ID` /
   `RESOURCE_SERVER_CLIENT_SECRET`. If unset, the app falls back to reusing
   `THUNDERID_ADMIN_CLIENT_ID` / `THUNDERID_ADMIN_CLIENT_SECRET`.
3. Ensure `NEXT_PUBLIC_THUNDERID_BASE_URL` and `THUNDERID_OU_ID` are set (they already
   are for the management API).

## Env additions (see `.env.example`)

RESOURCE_SERVER_CLIENT_ID=
RESOURCE_SERVER_CLIENT_SECRET=
# THUNDERID_INTROSPECTION_URL=   # only if your tenant's endpoint differs
RESOURCE_SERVER_AUD=https://agency.local/resource
AGENT_CLIENT_ID=
AGENT_CLIENT_SECRET=
# AGENT_SCOPE=                   # optional
AGENT_RECORD_ID=demo-record
APP_BASE_URL=http://localhost:3000

## Run the demo

npm install
npm run dev                      # Next app on :3000 (serves the protected route)

Then either:

**A) In-app (clickable kill-switch demo):**
1. Open an agent → **Run agent worker**. Expect `✓ Access granted` (HTTP 200, record JSON).
2. **Suspend** the agent (or fire/revoke it) in ThunderID.
3. Click **Run agent worker** again. Expect `✗ Access denied` (HTTP 401, `agent_inactive`).
   The same token would have kept working for minutes if we had only checked its signature
   — introspection is what makes the kill switch instant.

**B) Standalone worker:**

node agent-worker.mjs

Exit code `0` = granted, `1` = denied.

## Notes / honest caveats

- Introspection adds a network round-trip per request (vs. local JWT validation). For
  high throughput, cache `active` results with a short TTL keyed by `jti`.
- The introspection endpoint defaults to `{baseUrl}/ou/{ouId}/oauth2/introspect`; override
  with `THUNDERID_INTROSPECTION_URL` if your tenant differs.
- `RESOURCE_SERVER_AUD` turns on an audience check; leave it unset to skip it.