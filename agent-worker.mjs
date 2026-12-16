// agent-worker.mjs — standalone AGENCY agent worker (no build step, no dependencies).
//
// Demonstrates an autonomous agent authenticating with its OWN ThunderID OAuth client
// credentials (the client_id + client_secret from the app's "Regenerate secret" action)
// via the client_credentials grant, then calling the protected resource server.
//
// Run:
//   node agent-worker.mjs
// (env is loaded from .env.local / .env; set AGENT_CLIENT_ID and AGENT_CLIENT_SECRET first)

import { readFileSync } from "node:fs";

// Minimal .env loader (reads .env.local then .env, without clobbering real env).
function loadEnv() {
  for (const file of [".env.local", ".env"]) {
    try {
      const txt = readFileSync(new URL(file, import.meta.url), "utf8");
      for (const line of txt.split("\n")) {
        const m = line.match(/^\s*([\w.-]+)\s*=\s*(.*)\s*$/);
        if (m && !(m[1] in process.env)) {
          process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
        }
      }
    } catch {
      /* file absent — fine */
    }
  }
}
loadEnv();

const BASE_URL = process.env.NEXT_PUBLIC_THUNDERID_BASE_URL;
const OU_ID = process.env.THUNDERID_OU_ID;
const RECORD_ID = process.env.AGENT_RECORD_ID ?? "demo-record";
const APP_BASE = (process.env.APP_BASE_URL ?? "http://localhost:3000").replace(/\/+$/, "");

async function main() {
  if (!BASE_URL || !OU_ID) {
    console.error("✗ Missing NEXT_PUBLIC_THUNDERID_BASE_URL / THUNDERID_OU_ID");
    process.exit(1);
  }
  if (!process.env.AGENT_CLIENT_ID || !process.env.AGENT_CLIENT_SECRET) {
    console.error(
      "✗ Missing AGENT_CLIENT_ID / AGENT_CLIENT_SECRET.\n" +
        "  Get them from the agent's 'Regenerate secret' action in the app, then put them in .env.local.",
    );
    process.exit(1);
  }

  const tokenUrl = `${BASE_URL.replace(/\/+$/, "")}/ou/${OU_ID.replace(/^\/+|\/+$/g, "")}/oauth2/token`;
  console.log("→ Acquiring agent access token (client_credentials)…");

  const basic = Buffer.from(
    `${process.env.AGENT_CLIENT_ID}:${process.env.AGENT_CLIENT_SECRET}`,
  ).toString("base64");
  const body = new URLSearchParams({ grant_type: "client_credentials" });
  if (process.env.AGENT_SCOPE) body.set("scope", process.env.AGENT_SCOPE);

  const tRes = await fetch(tokenUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${basic}`,
    },
    body: body.toString(),
  });

  if (!tRes.ok) {
    console.error(`✗ Token request failed (${tRes.status}):`, await tRes.text());
    process.exit(1);
  }
  const { access_token } = await tRes.json();
  console.log("✓ Agent access token acquired.");

  const url = `${APP_BASE}/api/records/${RECORD_ID}`;
  console.log(`→ Calling protected resource ${url} …`);

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${access_token}` },
  });
  const text = await res.text();
  console.log(`← Protected resource responded: ${res.status}`);

  if (res.ok) {
    console.log("✓ AGENT ACCESS GRANTED — record:");
    console.log(text);
    process.exit(0);
  } else {
    console.log("✗ AGENT ACCESS DENIED — body:");
    console.log(text);
    process.exit(1);
  }
}

main().catch((e) => {
  console.error("Worker error:", e);
  process.exit(1);
});