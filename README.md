# AGENCY — HR for Autonomous Agents

> Hire AI agents as **real ThunderID identities**, scope their authority, and fire them
> with a click. The termination is *cryptographic*, not procedural — because the only
> thing standing between your bot and the API is its own identity.

Built for the **Agentic AI Community Day — ThunderID Grand Prize**.

## What it is

AGENCY is an HR portal for your bot workforce. Every "employee" is a first-class
**ThunderID agent identity** with a recorded human owner, scoped roles, and an
off-switch that actually works in real time: disable the agent in ThunderID and its
token is reported `active: false` on the very next introspection, so the resource
server rejects it. No API key to rotate, no "I hope this revoked."

- **Hire** — create a real ThunderID agent identity (OAuth `client_credentials`).
- **Roster** — see every agent, its roles/groups, status, and owner.
- **Scope** — grant roles/groups; the protected resource server enforces OAuth scope
  derived from the agent's introspection claim (`REQUIRED_SCOPE`, env-gated).
- **Kill switch** — suspend/revoke an agent and its next call returns `401` instantly
  (live RFC 7662 introspection, not a long-lived JWT that stays valid until expiry).
- **Audit** — every protected-resource decision (allow/deny + reason) is logged
  server-side and visible in a per-agent Access log and a global `/agency/audit`
  dashboard, exportable to CSV.
- **Fire** — disable the agent; its next API call returns `401`. Dead.

## Architecture

```
Human owner ──(OIDC, @thunderid/nextjs)──> Next.js app (AGENCY)
                                                │
                       hire/fire (admin token, POST /agents)        agent token (client_credentials)
                                                │                              │
                                          ThunderID ◄─────────────────── Agent worker
                                                │  introspect (RFC 7662)
                                                ▼
                                     Protected Resource Server  (live token introspection = kill switch)
```

- **ThunderID** is the source of truth for identity, authn, and authz.
- **Next.js + `@thunderid/nextjs`** handles human owner sign-in and the HR UI.
- **Resource server** (M3) validates agent access tokens via **RFC 7662 token
  introspection** (`ThunderIDNext.introspectToken`). Introspection — not offline JWT
  validation — is what makes the kill switch instantaneous: a suspended agent comes
  back `{ active: false }` on the next check, whereas a JWT would stay valid until it
  expired.
- **Authorization policy** (`lib/access-policy.ts`) is a pure function over the
  introspection claim (active / audience / scope), so it is unit-tested without a
  live tenant.

## Quick start (local)

1. **Run ThunderID** (see `../01-research.md`): `./start.sh --bootstrap-and-serve --admin-password <pw>`.
2. **Create a Next.js app** in the ThunderID Console → copy the Application ID + Flow Secret into `.env.local`.
3. **Create a Backend Service app** in the Console, assign it the `administrator` role → copy its Client ID + Secret into `.env.local`.
4. `cp .env.example .env.local` and fill values. You also need:
   - **Agent credentials** (`AGENT_CLIENT_ID` / `AGENT_CLIENT_SECRET`): open an agent in the app → **Regenerate secret**, copy the one-time values.
   - **Resource-server (introspecting) client**: a client authorized to introspect tokens. If unset, the app reuses the admin client above.
   - Optional: `RESOURCE_SERVER_AUD`, `REQUIRED_SCOPE` (scoped mode), `AGENT_SCOPE`.
5. `npm install && npm run dev` → open http://localhost:3000.

> Full setup, screenshots, and the (humorous) story are in the linked Medium article.

## Testing

`npm test` runs the authorization + audit suite with **no live tenant required** — it
compiles the pure policy/audit modules with the existing `typescript` devDep and runs
them under Node's built-in `node --test` (`tsconfig.test.json` → `.test-build/`,
gitignored). It covers the kill switch (`agent_inactive`), audience (`wrong_audience`),
scope (`missing_scope`), the M4 active-only default, and the audit log's newest-first
ordering + 200-entry cap.

## Observability

- **Per-agent Access log** (agent detail page): every call that agent made to the
  protected resource, filterable (All / Granted / Denied) and exportable to CSV.
- **Global dashboard** (`/agency/audit`): all agents' decisions in one table, filter by
  decision and by agent, with CSV export. Linked from the Agency header.

## Status

- [x] Milestone 0 — ThunderID running, endpoints verified
- [x] Milestone 1 — Next.js scaffold + human sign-in
- [x] Milestone 2 — Hire / Roster / Fire (agent lifecycle)
- [x] Milestone 3 — Protected resource server + agent worker (RFC 7662 introspection)
- [x] Milestone 4 — The kill switch that works (suspend → instant 401)
- [x] Milestone 5 — Scoped authority (OAuth scope from introspection claim) + server-side audit log
- [x] Milestone 6 — Pure, tested auth-policy gate (`evaluateAccess`) + observability (filter, CSV, `/agency/audit`)
- [x] Milestone 7 — Per-agent scope policy: the agency sets each agent's required OAuth scopes in the UI; the resource server enforces them per request (stored in `.data/agent-scopes.json`)
- [x] Milestone 8 — “THE BUREAU” UI overhaul: paper/dossier design system, Archivo + IBM Plex typography, and authored motion