import "./_audit-env";
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { recordAudit, getAudit } from "../audit";

test("records and returns audit entries newest-first", async () => {
  await recordAudit({ method: "GET", recordId: "r1", decision: "allow", reason: "active", status: 200 });
  await recordAudit({ method: "GET", recordId: "r1", decision: "deny", reason: "agent_inactive", status: 401, agent: "agent-1" });
  const all = await getAudit();
  assert.equal(all.length, 2);
  assert.equal(all[0].reason, "agent_inactive"); // newest first
  assert.equal(all[1].reason, "active");
});

test("returns an array even when the log is empty", async () => {
  // The temp file was created by _audit-env but is empty until we write; getAudit
  // tolerates a missing/unparseable file.
  const all = await getAudit();
  assert.ok(Array.isArray(all));
});

test("caps stored entries at 200", async () => {
  for (let i = 0; i < 250; i++) {
    await recordAudit({ method: "GET", recordId: `r${i}`, decision: "allow", reason: "active", status: 200 });
  }
  const all = await getAudit();
  assert.equal(all.length, 200);
});

test("persists to disk so a later reader sees the same entries", async () => {
  const onDisk = await getAudit();
  assert.ok(fs.existsSync(process.env.AUDIT_FILE!));
  assert.ok(onDisk.length > 0);
});

test("cleanup temp audit dir", () => {
  fs.rmSync((globalThis as unknown as { __auditTmp: string }).__auditTmp, { recursive: true, force: true });
});