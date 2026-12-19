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

test("inactive agent is denied even when scopes/audience would otherwise match", () => {
  const d = evaluateAccess(
    { active: false, aud: "https://x", scope: "agency:records:read agency:records:write" },
    { requiredScopes: ["agency:records:read"], resourceAud: "https://x" },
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

test("missing a required scope is denied with missing_scope", () => {
  assert.deepEqual(
    evaluateAccess({ active: true, scope: "agency:records:read" }, { requiredScopes: ["agency:records:write"] }),
    { ok: false, reason: "missing_scope", status: 403 },
  );
});

test("all required scopes present (space-separated) is allowed", () => {
  assert.deepEqual(
    evaluateAccess(
      { active: true, scope: "openid agency:records:read agency:records:write profile" },
      { requiredScopes: ["agency:records:read", "agency:records:write"] },
    ),
    { ok: true },
  );
});

test("missing ONE of multiple required scopes is denied", () => {
  assert.deepEqual(
    evaluateAccess(
      { active: true, scope: "agency:records:read" },
      { requiredScopes: ["agency:records:read", "agency:records:write"] },
    ),
    { ok: false, reason: "missing_scope", status: 403 },
  );
});

test("no required scopes means any active agent passes (M4 behavior)", () => {
  assert.deepEqual(evaluateAccess({ active: true, scope: "" }, { requiredScopes: [] }), { ok: true });
});