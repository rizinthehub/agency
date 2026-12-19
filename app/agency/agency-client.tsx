"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import type { BasicAgent } from "@thunderid/javascript";
import { useFormStatus } from "react-dom";
import { hireAction, fireAction, suspendAction, unsuspendAction } from "./actions";

function HireButton() {
  const { pending } = useFormStatus();
  return (
    <button className="btn btn-accent" type="submit" disabled={pending}>
      {pending ? "Hiring…" : "Hire agent"}
    </button>
  );
}

function FormButton({
  children,
  pendingLabel,
  variant = "ghost",
}: {
  children: ReactNode;
  pendingLabel: string;
  variant?: "ghost" | "danger";
}) {
  const { pending } = useFormStatus();
  return (
    <button className={`btn btn-${variant} btn-sm`} type="submit" disabled={pending}>
      {pending ? pendingLabel : children}
    </button>
  );
}

export function AgencyClient({ agents }: { agents: BasicAgent[] }) {
  return (
    <main className="agency">
      <div className="wrap">
        <header className="agency-head">
          <div>
            <p className="eyebrow">Agentic AI Community Day</p>
            <h1>Your Agency</h1>
            <p className="muted">
              Every agent is a real ThunderID identity. Hire, scope, and fire from one place.
            </p>
          </div>
          <span className="agent-count">
            {agents.length} {agents.length === 1 ? "agent" : "agents"}
          </span>
          <Link href="/agency/audit" className="audit-link">Access log →</Link>
        </header>

        <form className="hire-form" action={hireAction}>
          <span className="mono-label">New personnel</span>
          <input
            className="field"
            name="name"
            placeholder="Agent name"
            required
            maxLength={80}
          />
          <input
            className="field"
            name="description"
            placeholder="What it does (optional)"
            maxLength={200}
          />
          <HireButton />
        </form>

        {agents.length === 0 ? (
          <div className="empty">No agents yet — hire your first one above.</div>
        ) : (
          <ul className="agent-grid">
            {agents.map((a) => {
              const name = (a.attributes?.name as string) ?? a.id;
              const statusValue = a.status?.value;
              const active = statusValue === "ACTIVE";
              return (
                <li key={a.id} className="agent-sheet">
                  <div className="agent-meta">
                    <div>
                      <div className="agent-name">{name}</div>
                      <p className="agent-type">{a.type}</p>
                    </div>
                    <span className={`stamp ${active ? "is-active" : "is-off"}`}>
                      {statusValue ?? "UNKNOWN"}
                    </span>
                  </div>
                  <Link href={`/agency/${a.id}`} className="agent-manage">Manage authority →</Link>
                  <div className="agent-actions">
                    {active ? (
                      <form action={suspendAction}>
                        <input type="hidden" name="id" value={a.id} />
                        <FormButton pendingLabel="Suspending…">Suspend</FormButton>
                      </form>
                    ) : (
                      <form action={unsuspendAction}>
                        <input type="hidden" name="id" value={a.id} />
                        <FormButton pendingLabel="Activating…">Activate</FormButton>
                      </form>
                    )}
                    <form action={fireAction}>
                      <input type="hidden" name="id" value={a.id} />
                      <FormButton pendingLabel="Firing…" variant="danger">Fire</FormButton>
                    </form>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </main>
  );
}