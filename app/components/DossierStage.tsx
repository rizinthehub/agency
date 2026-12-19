"use client";

import { useEffect, useState } from "react";

/**
 * Authored "cursor story" for the landing hero — in the spirit of the stageshow
 * skill: a scripted scene (hire → scope → fire) with a moving cursor and a status
 * stamp, not an ambient keyframe loop. Respects prefers-reduced-motion (shows the
 * final "active" state, no cycling).
 */
const SEQ = [
  { log: "> identity issued · ThunderID #A-204", status: "ACTIVE", label: "ISSUED" },
  { log: "> scope bound · records:read", status: "ACTIVE", label: "SCOPED" },
  { log: "> TERMINATED · token revoked", status: "SUSPENDED", label: "FIRED" },
] as const;

export function DossierStage() {
  const [i, setI] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    if (mq.matches) return;
    const t = setInterval(() => setI((p) => (p + 1) % SEQ.length), 2400);
    return () => clearInterval(t);
  }, []);

  const act = SEQ[i];
  const logs = SEQ.slice(0, i + 1).map((s) => s.log);
  const cursor = [
    { left: "30%", top: "34%" },
    { left: "30%", top: "60%" },
    { left: "68%", top: "14%" },
  ][i];
  const terminated = act.status === "SUSPENDED";

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        fontFamily: "var(--font-mono)",
        color: "var(--ink)",
      }}
      aria-hidden="true"
    >
      {/* file header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1.5px solid var(--ink)",
          padding: "10px 14px",
          fontSize: 11,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
        }}
      >
        <span>Personnel File — Agent</span>
        <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: terminated ? "var(--alarm)" : "var(--ok)",
              display: "inline-block",
            }}
          />
          REC
        </span>
      </div>

      {/* body */}
      <div style={{ display: "flex", gap: 16, padding: 16, flex: 1 }}>
        {/* portrait */}
        <div
          style={{
            width: 92,
            height: 92,
            border: "1.5px solid var(--ink)",
            borderRadius: 2,
            display: "grid",
            placeItems: "center",
            fontFamily: "var(--font-display)",
            fontWeight: 800,
            fontStretch: "125%",
            fontSize: 30,
            background: terminated ? "var(--alarm)" : "var(--paper)",
            color: terminated ? "var(--alarm-ink)" : "var(--ink)",
            position: "relative",
            overflow: "hidden",
          }}
        >
          A7
          {terminated && (
            <span
              style={{
                position: "absolute",
                inset: 0,
                display: "grid",
                placeItems: "center",
                background:
                  "repeating-linear-gradient(45deg, transparent, transparent 6px, rgba(216,57,43,0.18) 6px, rgba(216,57,43,0.18) 12px)",
              }}
            />
          )}
        </div>

        {/* info */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
          <div>
            <div style={{ fontSize: 10, letterSpacing: "0.16em", color: "var(--ink-2)" }}>NAME</div>
            <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontStretch: "125%", fontSize: 20 }}>
              ATLAS-7
            </div>
          </div>
          <div>
            <div style={{ fontSize: 10, letterSpacing: "0.16em", color: "var(--ink-2)" }}>ROLE</div>
            <div style={{ fontSize: 13 }}>records.clerk</div>
          </div>
          <div style={{ marginTop: "auto", display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 10, letterSpacing: "0.16em", color: "var(--ink-2)" }}>STATUS</span>
            <span
              key={act.label}
              className="stamp-in stamp"
              style={{
                color: terminated ? "var(--alarm)" : "var(--ok)",
                borderColor: terminated ? "var(--alarm)" : "var(--ok)",
              }}
            >
              {act.status}
            </span>
          </div>
        </div>
      </div>

      {/* log */}
      <div
        style={{
          borderTop: "1px solid var(--rule)",
          padding: "10px 14px",
          fontSize: 11,
          lineHeight: 1.7,
          background: "var(--surface)",
          minHeight: 78,
        }}
      >
        {logs.map((l, idx) => (
          <div
            key={idx}
            style={{
              color: idx === logs.length - 1 ? "var(--ink)" : "var(--ink-2)",
              fontWeight: idx === logs.length - 1 ? 600 : 400,
            }}
          >
            {l}
          </div>
        ))}
      </div>

      {/* scripted cursor */}
      {!reduced && (
        <div
          style={{
            position: "absolute",
            left: cursor.left,
            top: cursor.top,
            transition: "left 0.6s cubic-bezier(0.2,0.8,0.2,1), top 0.6s cubic-bezier(0.2,0.8,0.2,1)",
            fontSize: 18,
            pointerEvents: "none",
          }}
        >
          ⌖
        </div>
      )}
    </div>
  );
}