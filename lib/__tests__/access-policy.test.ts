import { test } from "node:test";
import assert from "node:assert/strict";
import { evaluateAccess } from "../access-policy";

test("active agent with no policy required is allowed", () => {
  assert.deepEqual(evaluateAccess({ active: true }, {}), { ok: true });
});

test("inactive agent is denied with agent_inactive (kill switch)", () => {
  assert.deepEqual(evaluateAccess({ active: false }, {}), {
    ok: false,
    reason: "agent_inactive",
    status: 401,
  });
});

test("inactive agent is denied even when scope/audience would otherwise match", () => {
  const d = evaluateAccess(
    { active: false, aud: "https://x", scope: "agency:records" },
    { requiredScope: "agency:records", resourceAud: "https://x" },
  );
  assert.equal(d.ok, false);
  if (!d.ok) assert.equal(d.reason, "agent_inactive");
});

test("wrong audience is denied with wrong_audience", () => {
  assert.deepEqual(
    evaluateAccess({ active: true, aud: "https://other" }, { resourceAud: "https://x" }),
    { ok: false, reason: "wrong_audience", status: 403 },
  );
});

test("audience array match is allowed", () => {
  assert.deepEqual(
    evaluateAccess({ active: true, aud: ["https://a", "https://x"] }, { resourceAud: "https://x" }),
    { ok: true },
  );
});

test("missing required scope is denied with missing_scope", () => {
  assert.deepEqual(
    evaluateAccess({ active: true, scope: "agency:other" }, { requiredScope: "agency:records" }),
    { ok: false, reason: "missing_scope", status: 403 },
  );
});

test("required scope present (space-separated) is allowed", () => {
  assert.deepEqual(
    evaluateAccess({ active: true, scope: "openid agency:records profile" }, { requiredScope: "agency:records" }),
    { ok: true },
  );
});

test("no required scope means any active agent passes (M4 behavior)", () => {
  assert.deepEqual(evaluateAccess({ active: true, scope: "" }, { requiredScope: undefined }), { ok: true });
});