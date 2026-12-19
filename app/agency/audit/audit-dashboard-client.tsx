"use client";

import { useState } from "react";
import Link from "next/link";
import type { AuditEntry } from "@/lib/audit";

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

export function AuditDashboardClient({ entries }: { entries: AuditEntry[] }) {
  const [filter, setFilter] = useState<"all" | "allow" | "deny">("all");
  const [agent, setAgent] = useState("");
  const agents = Array.from(new Set(entries.map((e) => e.agent).filter(Boolean) as string[]));
  const shown = entries.filter(
    (e) => (filter === "all" || e.decision === filter) && (!agent || e.agent === agent),
  );

  return (
    <main className="agency">
      <div className="wrap">
        <Link href="/agency" className="back-link">← Back to Agency</Link>

        <header className="detail-head">
          <div>
            <p className="eyebrow">Observability</p>
            <h1>Access log</h1>
            <p className="muted">
              Every decision the protected resource server made, decided by live introspection.
              A suspension appears here as a denial in real time.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => downloadCsv(entries, "agency-access-log.csv")}
            disabled={entries.length === 0}
          >
            Download CSV
          </button>
        </header>

        <div className="audit-filter">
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
          <select
            className="field"
            value={agent}
            onChange={(e) => setAgent(e.target.value)}
            style={{ maxWidth: "18rem" }}
            aria-label="Filter by agent"
          >
            <option value="">All agents</option>
            {agents.map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
        </div>

        {shown.length === 0 ? (
          <p className="muted">No access attempts yet — run an agent worker from an agent&apos;s page.</p>
        ) : (
          <div className="audit-wrap">
            <table className="audit-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Agent</th>
                  <th>Method</th>
                  <th>Record</th>
                  <th>Decision</th>
                  <th>Reason</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((e, i) => (
                  <tr key={i}>
                    <td className="mono">{new Date(e.ts).toLocaleString()}</td>
                    <td className="mono">{e.agent ?? "—"}</td>
                    <td>{e.method}</td>
                    <td>{e.recordId}</td>
                    <td>
                      <span className={`decision ${e.decision === "allow" ? "grant" : "deny"}`}>
                        {e.decision === "allow" ? "✓ granted" : "✗ denied"}
                      </span>
                    </td>
                    <td>{e.reason}</td>
                    <td className="mono">{e.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}