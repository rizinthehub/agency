/**
 * M5 access audit log.
 *
 * Every decision the protected resource server makes (allow / deny, with the reason)
 * is appended here so the kill switch and grants are observable — not just a 200/401
 * the agent sees, but a record the human owner can inspect. Server-only; lives in
 * `.data/audit.json` alongside the record store. Set AUDIT_FILE to point it elsewhere
 * (also used by the test suite to avoid touching the real log).
 */
import { promises as fs } from "fs";
import path from "path";

export type AuditEntry = {
  ts: string; // ISO timestamp
  agent?: string; // agent client_id from introspection
  method: string; // GET / PUT
  recordId: string;
  decision: "allow" | "deny";
  reason: string; // active | agent_inactive | missing_token | wrong_audience | missing_scope | introspection_failed
  status: number; // HTTP status returned
};

const AUDIT_FILE = process.env.AUDIT_FILE
  ? path.resolve(process.env.AUDIT_FILE)
  : path.join(process.cwd(), ".data", "audit.json");
const MAX_ENTRIES = 200;

async function readAll(): Promise<AuditEntry[]> {
  try {
    const raw = await fs.readFile(AUDIT_FILE, "utf8");
    return JSON.parse(raw) as AuditEntry[];
  } catch {
    return [];
  }
}

export async function recordAudit(entry: Omit<AuditEntry, "ts">): Promise<void> {
  const all = await readAll();
  all.unshift({ ts: new Date().toISOString(), ...entry });
  await fs.mkdir(path.dirname(AUDIT_FILE), { recursive: true });
  await fs.writeFile(AUDIT_FILE, JSON.stringify(all.slice(0, MAX_ENTRIES), null, 2), "utf8");
}

export async function getAudit(): Promise<AuditEntry[]> {
  return readAll();
}