import "./_scopes-env";
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { getRequiredScopes, setRequiredScopes } from "../agent-scopes";

test("returns [] when no policy is set", async () => {
  assert.deepEqual(await getRequiredScopes("agent-x"), []);
});

test("persists and reads back required scopes", async () => {
  await setRequiredScopes("agent-x", ["agency:records:read", "agency:records:write"]);
  const got = await getRequiredScopes("agent-x");
  assert.deepEqual(got.sort(), ["agency:records:read", "agency:records:write"]);
});

test("filters invalid scopes and dedupes", async () => {
  await setRequiredScopes("agent-y", ["agency:records:read", "bogus:scope", "agency:records:read"]);
  assert.deepEqual(await getRequiredScopes("agent-y"), ["agency:records:read"]);
});

test("clearing (empty array) removes the policy", async () => {
  await setRequiredScopes("agent-z", ["agency:records:admin"]);
  await setRequiredScopes("agent-z", []);
  assert.deepEqual(await getRequiredScopes("agent-z"), []);
});

test("cleanup temp scopes dir", () => {
  fs.rmSync((globalThis as unknown as { __scopesTmp: string }).__scopesTmp, { recursive: true, force: true });
});