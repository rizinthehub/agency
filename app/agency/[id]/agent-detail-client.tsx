"use client";

import type { ReactNode } from "react";
import { useActionState, useState } from "react";
import Link from "next/link";
import { useFormStatus } from "react-dom";
import {
  grantRoleAction,
  revokeRoleAction,
  addGroupAction,
  removeGroupAction,
  regenerateSecretAction,
  runAgentWorkerAction,
  suspendAgentAction,
  unsuspendAgentAction,
  fireAgentAction,
  setAgentScopesAction,
} from "./actions";
import type { WorkerResult } from "@/lib/agent-token";
import type { AuditEntry } from "@/lib/audit";

function FormButton({ children, pendingLabel }: { children: ReactNode; pendingLabel: string }) {
  const { pending } = useFormStatus();
  return (
    <button className="btn btn-accent btn-sm" type="submit" disabled={pending}>
      {pending ? pendingLabel : children}
    </button>
  );
}

type RoleLite = { id: string; name: string };
type GroupLite = { id: string; name: string };

export function AgentAuthorityClient({
  agentId,
  name,
  status,
  type,
  roles,
  groups,
  allRoles,
  allGroups,
  audit,
  agentClientId,
  availableScopes,
  requiredScopes,
}: {
  agentId: string;
  name: string;
  status: string;
  type: string;
  roles: string[];
  groups: GroupLite[];
  allRoles: RoleLite[];
  allGroups: GroupLite[];
  audit: AuditEntry[];
  agentClientId: string;
  availableScopes: string[];
  requiredScopes: string[];
}) {
  const active = status === "ACTIVE";
  const roleByName = new Map(allRoles.map((r) => [r.name, r.id]));
  const assignedRoleNames = new Set(roles);
  const availableRoles = allRoles.filter((r) => !assignedRoleNames.has(r.name));
  const assignedGroupIds = new Set(groups.map((g) => g.id));
  const availableGroups = allGroups.filter((g) => !assignedGroupIds.has(g.id));

  return (
    <main className="agency detail">
      <div className="wrap">
        <Link href="/agency" className="back-link">← Back to Agency</Link>

        <header className="detail-head">
          <div>
            <p className="eyebrow">Agent identity</p>
            <h1>{name}</h1>
            <p className="muted">{type}</p>
          </div>
          <span className={`agent-status ${active ? "is-active" : "is-off"}`}>{status}</span>
        </header>

        <LifecycleSection agentId={agentId} status={status} />

        <section className="auth-section">
          <div className="section-head">
            <h2>Roles</h2>
            <p className="muted">Scoped authority this agent holds, directly or through its groups.</p>
          </div>

          <ul className="chip-list">
            {roles.length === 0 && <li className="muted">No roles assigned.</li>}
            {roles.map((rname) => {
              const rid = roleByName.get(rname);
              return (
                <li key={rname} className="chip">
                  <span>{rname}</span>
                  {rid && (
                    <form action={revokeRoleAction}>
                      <input type="hidden" name="agentId" value={agentId} />
                      <input type="hidden" name="roleId" value={rid} />
                      <button className="chip-x" type="submit" aria-label={`Revoke ${rname}`}>×</button>
                    </form>
                  )}
                </li>
              );
            })}
          </ul>

          {availableRoles.length > 0 ? (
            <form className="grant-row" action={grantRoleAction}>
              <input type="hidden" name="agentId" value={agentId} />
              <select className="field" name="roleId" defaultValue="" required aria-label="Role to grant">
                <option value="" disabled>Grant a role…</option>
                {availableRoles.map((r) => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
              <FormButton pendingLabel="Granting…">Grant</FormButton>
            </form>
          ) : (
            <p className="muted grant-empty">All available roles are assigned.</p>
          )}
        </section>

        <section className="auth-section">
          <div className="section-head">
            <h2>Groups</h2>
            <p className="muted">Collections this agent belongs to.</p>
          </div>

          <ul className="chip-list">
            {groups.length === 0 && <li className="muted">Not in any group.</li>}
            {groups.map((g) => (
              <li key={g.id} className="chip">
                <span>{g.name}</span>
                <form action={removeGroupAction}>
                  <input type="hidden" name="agentId" value={agentId} />
                  <input type="hidden" name="groupId" value={g.id} />
                  <button className="chip-x" type="submit" aria-label={`Remove from ${g.name}`}>×</button>
                </form>
              </li>
            ))}
          </ul>

          {availableGroups.length > 0 ? (
            <form className="grant-row" action={addGroupAction}>
              <input type="hidden" name="agentId" value={agentId} />
              <select className="field" name="groupId" defaultValue="" required aria-label="Group to join">
                <option value="" disabled>Add to a group…</option>
                {availableGroups.map((g) => (
                  <option key={g.id} value={g.id}>{g.name}</option>
                ))}
              </select>
              <FormButton pendingLabel="Adding…">Add</FormButton>
            </form>
          ) : (
            <p className="muted grant-empty">No further groups to join.</p>
          )}
        </section>

        <ScopeSection
          agentId={agentId}
          agentClientId={agentClientId}
          availableScopes={availableScopes}
          requiredScopes={requiredScopes}
        />

        <WorkerSection status={status} />

        <AuditSection entries={audit} />

        <SecretSection agentId={agentId} />
      </div>
    </main>
  );
}

/**
 * M4 kill switch: flip the agent's live status and the protected resource server
 * rejects its next call. Suspend/Reactivate are reversible (repeatable demo);
 * Fire is permanent and returns to the roster.
 */
function LifecycleSection({ agentId, status }: { agentId: string; status: string }) {
  const active = status === "ACTIVE";
  const suspended = status === "SUSPENDED";

  return (
    <section className="auth-section">
      <div className="section-head">
        <h2>Lifecycle &amp; kill switch</h2>
        <p className="muted">
          Suspending or firing an agent revokes its access to the protected resource server in
          real time — its next token or call is rejected on sight.
        </p>
      </div>

      <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", marginTop: "0.6rem" }}>
        {active && (
          <form action={suspendAgentAction}>
            <input type="hidden" name="agentId" value={agentId} />
            <button className="btn btn-danger btn-sm" type="submit">Suspend agent</button>
          </form>
        )}
        {suspended && (
          <form action={unsuspendAgentAction}>
            <input type="hidden" name="agentId" value={agentId} />
            <button className="btn btn-accent btn-sm" type="submit">Reactivate agent</button>
          </form>
        )}
        <form action={fireAgentAction}>
          <input type="hidden" name="agentId" value={agentId} />
          <button className="btn btn-danger btn-sm" type="submit">Fire agent</button>
        </form>
      </div>
    </section>
  );
}

/**
 * M7: per-agent scope policy. The agency picks which OAuth scopes this agent's token
 * must present to the protected resource server. The resource server reads this policy
 * (keyed by the agent's client_id) on every request and denies anything missing a
 * required scope with 403 — even for an otherwise-active agent.
 */
function ScopeSection({
  agentId,
  agentClientId,
  availableScopes,
  requiredScopes,
}: {
  agentId: string;
  agentClientId: string;
  availableScopes: string[];
  requiredScopes: string[];
}) {
  const hasClient = Boolean(agentClientId);

  return (
    <section className="auth-section">
      <div className="section-head">
        <h2>Required scopes</h2>
        <p className="muted">
          The OAuth scopes this agent&apos;s token must present to the protected resource
          server. Enforced on every call — missing one returns 403. Leave all unchecked to
          fall back to the global REQUIRED_SCOPE default.
        </p>
      </div>

      {!hasClient ? (
        <p className="muted">Regenerate this agent&apos;s secret to enable per-agent scope policy.</p>
      ) : (
        <form action={setAgentScopesAction}>
          <input type="hidden" name="agentId" value={agentId} />
          <input type="hidden" name="clientId" value={agentClientId} />
          <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem", margin: "0.5rem 0" }}>
            {availableScopes.map((s) => (
              <label key={s} style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.9rem" }}>
                <input type="checkbox" name="scopes" value={s} defaultChecked={requiredScopes.includes(s)} />
                <code>{s}</code>
              </label>
            ))}
          </div>
          <FormButton pendingLabel="Saving…">Save required scopes</FormButton>
        </form>
      )}

      {hasClient && requiredScopes.length > 0 && (
        <p className="muted" style={{ marginTop: "0.5rem" }}>
          Currently required: {requiredScopes.join(", ")}
        </p>
      )}
    </section>
  );
}

function WorkerSection({ status }: { status: string }) {
  const [result, formAction, pending] = useActionState(runAgentWorkerAction, null);
  const active = status === "ACTIVE";

  return (
    <section className="auth-section">
      <div className="section-head">
        <h2>Agent worker</h2>
        <p className="muted">
          Dispatch this agent to the protected resource server. Access is enforced by live
          token introspection — suspend the agent and the next call is denied.
        </p>
      </div>

      <p className={`agent-status ${active ? "is-active" : "is-off"}`}>{status}</p>
      <p className="muted" style={{ marginTop: "0.4rem" }}>
        {active
          ? "Agent is ACTIVE — worker calls to the protected resource are allowed."
          : "Agent is SUSPENDED — the next worker call will be denied in real time (kill switch)."}
      </p>

      <form action={formAction}>
        <button className="btn btn-accent btn-sm" type="submit" disabled={pending}>
          {pending ? "Dispatching…" : "▶ Run agent worker"}
        </button>
      </form>

      {result && (
        <div
          style={{
            marginTop: "0.9rem",
            padding: "0.75rem 0.9rem",
            borderRadius: "10px",
            border: `1px solid ${result.ok ? "#1f9d55" : "#c0392b"}`,
            background: result.ok ? "rgba(31,157,85,0.08)" : "rgba(192,57,43,0.08)",
          }}
        >
          <p style={{ margin: "0 0 0.4rem", fontWeight: 600 }}>
            {result.ok ? "✓ Access granted" : "✗ Access denied"}
            {result.status ? ` (HTTP ${result.status})` : ""}
          </p>
          {result.error && (
            <p style={{ margin: "0 0 0.4rem", color: "#c0392b", fontSize: "0.85rem" }}>{result.error}</p>
          )}
          <pre
            style={{
              margin: 0,
              fontSize: "0.78rem",
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
              fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            }}
          >
            {JSON.stringify(result.data, null, 2)}
          </pre>
        </div>
      )}
    </section>
  );
}

/**
 * M5: every protected-resource decision (allow / deny + reason) is logged. This makes
 * the kill switch and the scope checks observable rather than a bare 200/401. M6 adds
 * filtering and CSV export so the log is actually useful during a kill-switch drill.
 */
function downloadCsv(entries: AuditEntry[], filename: string) {
  const header = "ts,agent,method,recordId,decision,reason,status";
  const rows = entries.map((e) =>
    [e.ts, e.agent ?? "", e.method, e.recordId, e.decision, e.reason, e.status]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`)
      .join(","),
  );
  const csv = [header, ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function AuditSection({ entries }: { entries: AuditEntry[] }) {
  const [filter, setFilter] = useState<"all" | "allow" | "deny">("all");
  const shown = entries.filter((e) => filter === "all" || e.decision === filter);

  return (
    <section className="auth-section">
      <div className="section-head">
        <h2>Access log</h2>
        <p className="muted">
          Every call this agent made to the protected resource, decided by live introspection.
          A suspension shows up here as a denial in real time.
        </p>
      </div>

      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "0.7rem" }}>
        {(["all", "allow", "deny"] as const).map((f) => (
          <button
            key={f}
            type="button"
            className={`btn btn-sm ${filter === f ? "btn-accent" : "btn-ghost"}`}
            onClick={() => setFilter(f)}
          >
            {f === "all" ? "All" : f === "allow" ? "Granted" : "Denied"}
          </button>
        ))}
        <button
          type="button"
          className="btn btn-sm btn-ghost"
          onClick={() => downloadCsv(entries, "agent-access-log.csv")}
          disabled={entries.length === 0}
        >
          Download CSV
        </button>
      </div>

      {shown.length === 0 ? (
        <p className="muted">
          No {filter === "all" ? "" : filter === "allow" ? "granted " : "denied "}
          access attempts yet{filter === "all" ? " — run the agent worker above." : "."}
        </p>
      ) : (
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "0.4rem" }}>
          {shown.map((e, i) => (
            <li
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.6rem",
                padding: "0.45rem 0.6rem",
                borderRadius: "8px",
                fontSize: "0.82rem",
                border: "1px solid var(--border, #2a3b54)",
                background: e.decision === "allow" ? "rgba(31,157,85,0.06)" : "rgba(192,57,43,0.06)",
              }}
            >
              <span
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  background: e.decision === "allow" ? "#1f9d55" : "#c0392b",
                  flex: "0 0 auto",
                }}
              />
              <span style={{ fontFamily: "ui-monospace, monospace", fontWeight: 600 }}>{e.method}</span>
              <span style={{ fontWeight: 600 }}>{e.decision === "allow" ? "✓ granted" : "✗ denied"}</span>
              <span className="muted" style={{ flex: 1 }}>{e.reason}{e.status ? ` (${e.status})` : ""}</span>
              <span className="muted" style={{ opacity: 0.7 }}>
                {new Date(e.ts).toLocaleTimeString()}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function SecretSection({ agentId }: { agentId: string }) {
  const [state, formAction, pending] = useActionState(
    regenerateSecretAction,
    null,
  );

  return (
    <section className="auth-section">
      <div className="section-head">
        <h2>Client secret</h2>
        <p className="muted">Rotate this agent&apos;s OAuth client secret. The new value is shown only once.</p>
      </div>

      <form action={formAction}>
        <input type="hidden" name="agentId" value={agentId} />
        <button className="btn btn-accent btn-sm" type="submit" disabled={pending}>
          {pending ? "Regenerating…" : "Regenerate secret"}
        </button>
      </form>

      {state?.error && <p className="secret-error">{state.error}</p>}

      {state?.clientSecret && (
        <div className="secret-box">
          <p className="secret-warn">Copy this now — it will not be shown again.</p>
          <label className="secret-label">Client ID</label>
          <code className="secret-value">{state.clientId}</code>
          <label className="secret-label">New client secret</label>
          <code className="secret-value">{state.clientSecret}</code>
        </div>
      )}
    </section>
  );
}