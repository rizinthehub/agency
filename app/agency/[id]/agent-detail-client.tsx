"use client";

import type { ReactNode } from "react";
import { useActionState } from "react";
import Link from "next/link";
import { useFormStatus } from "react-dom";
import {
  grantRoleAction,
  revokeRoleAction,
  addGroupAction,
  removeGroupAction,
  regenerateSecretAction,
} from "./actions";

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
}: {
  agentId: string;
  name: string;
  status: string;
  type: string;
  roles: string[];
  groups: GroupLite[];
  allRoles: RoleLite[];
  allGroups: GroupLite[];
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

        <SecretSection agentId={agentId} />
      </div>
    </main>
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