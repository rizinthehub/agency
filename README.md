# AGENCY — HR for Autonomous Agents

> Hire AI agents as **real ThunderID identities**, scope their authority, and fire them
> with a click. The termination is *cryptographic*, not procedural — because the only
> thing standing between your bot and the API is its own identity.

Built for the **Agentic AI Community Day — ThunderID Grand Prize**.

## What it is

AGENCY is an HR portal for your bot workforce. Every "employee" is a first-class
**ThunderID agent identity** with a recorded human owner, scoped roles, and an
off-switch that actually works: disable the agent in ThunderID and its token stops
validating, so the resource server rejects it. No API key to rotate, no "I hope
this revoked."

- **Hire** — create a real ThunderID agent identity (OAuth `client_credentials`).
- **Roster** — see every agent, its scopes, owner, and last-seen.
- **Audit** — every action the agent takes is attributed to *that* agent.
- **Fire** — disable the agent; its next API call returns `401`. Dead.

## Architecture

```
Human owner ──(OIDC, @thunderid/nextjs)──> Next.js app (AGENCY)
                                                │
                       hire/fire (admin token, POST /agents)        agent token (client_credentials)
                                                │                              │
                                          ThunderID ◄─────────────────── Agent worker
                                                │
                                     Protected Resource Server  (validates agent JWT via JWKS)
```

- **ThunderID** is the source of truth for identity, authn, and authz.
- **Next.js + `@thunderid/nextjs`** handles human owner sign-in and the HR UI.
- **Resource server** (Milestone 3) validates agent access tokens offline against
  ThunderID's JWKS, enforcing `iss` / `aud` / `scope`.

## Quick start (local)

1. **Run ThunderID** (see `../01-research.md`): `./start.sh --bootstrap-and-serve --admin-password <pw>`.
2. **Create a Next.js app** in the ThunderID Console → copy the Application ID + Flow Secret into `.env.local`.
3. **Create a Backend Service app** in the Console, assign it the `administrator` role → copy its Client ID + Secret into `.env.local`.
4. `cp .env.example .env.local` and fill values.
5. `npm install && npm run dev` → open http://localhost:3000.

> Full setup, screenshots, and the (humorous) story are in the linked Medium article.

## Status

- [x] Milestone 0 — ThunderID running, endpoints verified
- [x] Milestone 1 — Next.js scaffold + human sign-in (this repo)
- [x] Milestone 2 — Hire / Roster / Fire (agent lifecycle)
- [x] Milestone 3 — Protected resource server + agent worker
- [x] Milestone 4 — The kill switch that works (demo)
- [x] Milestone 5 — Enhancements (VC employment record, reviews, MCP)
