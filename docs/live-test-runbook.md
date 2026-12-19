# Live end-to-end test (your ThunderID tenant)

Everything in M0–M6 is unit-tested without a tenant (`npm test`, 13/13) and builds
clean. This runbook validates the one thing the tests can't: the **real** ThunderID
round-trip — issue an agent token → introspect it → suspend the agent → see the next
call denied in real time. Run it locally against your own ThunderID.

## Prerequisites

1. ThunderID running locally (`./start.sh --bootstrap-and-serve --admin-password <pw>`).
2. `.env.local` filled from `.env.example`, including:
   - `NEXT_PUBLIC_THUNDERID_BASE_URL`, `THUNDERID_OU_ID`, `THUNDERID_ADMIN_CLIENT_ID/SECRET`
   - `RESOURCE_SERVER_CLIENT_ID/SECRET` — a client authorized to **introspect** tokens
     (falls back to the admin client if unset).
3. An agent with its **own** OAuth `client_credentials` grant:
   - In the app: open the agent → **Regenerate secret** → copy `client_id` + `client_secret`
     (shown once) into `.env.local` as `AGENT_CLIENT_ID` / `AGENT_CLIENT_SECRET`.
   - If your tenant's personal-agent type lacks `client_credentials`, register a dedicated
     M2M "agent worker" OAuth client and use its credentials instead.
4. `npm install && npm run dev` (app on :3000). Seed record is `demo-record`.

## A) In-app kill-switch drill

1. Open the agent → **Run agent worker**.
   - Expect `✓ Access granted` (HTTP 200) and the record JSON.
   - Expect a new `granted` line in the **Access log** and on `/agency/audit`.
2. **Suspend** the agent (Lifecycle section) — or suspend/revoke it in ThunderID directly.
3. **Run agent worker** again.
   - Expect `✗ Access denied` (HTTP 401, `agent_inactive`).
   - Expect a `denied` line in the Access log. This proves the kill switch: the same token
     would have kept working for minutes if we'd only checked its signature.

## B) Standalone worker

```bash
node agent-worker.mjs      # exit 0 = granted, 1 = denied
```

## C) Per-agent scope check (M7)

1. In the app, open the agent → **Required scopes** → tick `agency:records:read` → Save.
2. Make sure the agent's token actually carries that scope: set `AGENT_SCOPE=agency:records:read`
   in `.env.local` and re-run the worker from a **fresh token** (or restart the worker script).
   - With the scope present → `✓ Access granted`.
   - Remove the scope (or tick a scope the token doesn't have) → `✗ Access denied` (HTTP 403,
     `missing_scope`) even while the agent is ACTIVE — fine-grained, managed authority.

## What you're proving

- **Introspection over signature**: suspension is reflected on the next call, not at JWT expiry.
- **Scope is enforced, not just authn**: an active agent without the required scope is denied.
- **Observable**: every allow/deny is in the audit log, per-agent and globally.

If a step fails, the route returns the reason in the JSON body (`agent_inactive`,
`wrong_audience`, `missing_scope`, `missing_token`, `introspection_failed`) — that tells you
exactly which gate tripped.
