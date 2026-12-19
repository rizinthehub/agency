// Test-only: point the scope policy store at a temp file BEFORE lib/agent-scopes is
// imported, so the scope tests never touch the real .data/agent-scopes.json.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "scopes-test-"));
process.env.AGENT_SCOPES_FILE = path.join(tmp, "agent-scopes.json");
(globalThis as unknown as { __scopesTmp: string }).__scopesTmp = tmp;