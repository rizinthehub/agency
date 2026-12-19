// Test-only: point the audit log at a temp file BEFORE lib/audit is imported,
// so the audit tests never touch the real .data/audit.json.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "audit-test-"));
process.env.AUDIT_FILE = path.join(tmp, "audit.json");
(globalThis as unknown as { __auditTmp: string }).__auditTmp = tmp;