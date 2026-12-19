import { NextRequest, NextResponse } from "next/server";
import { introspectAgentToken, type IntrospectionResult } from "@/lib/resource-server";
import { getRecord, putRecord } from "@/lib/records";
import { recordAudit } from "@/lib/audit";
import { evaluateAccess } from "@/lib/access-policy";
import { getRequiredScopes } from "@/lib/agent-scopes";

export const dynamic = "force-dynamic";

function bearerToken(req: NextRequest): string | null {
  const auth = req.headers.get("authorization") ?? "";
  const m = auth.match(/^Bearer\s+(.+)$/i);
  return m ? m[1] : null;
}

type AuthResult = { denied: NextResponse | null; intro: IntrospectionResult | null };

/**
 * Enforce agent authentication via live token introspection. Records every decision in
 * the audit log. Returns a response when access is denied, or `intro` when authorized.
 *
 * The purity of the allow/deny decision lives in `evaluateAccess` (lib/access-policy)
 * so it is unit-testable without a tenant. Scopes are resolved per-agent (M7) and fall
 * back to the global REQUIRED_SCOPE env when no per-agent policy exists.
 */
async function authorize(req: NextRequest, id: string): Promise<AuthResult> {
  const token = bearerToken(req);
  if (!token) {
    await recordAudit({ method: req.method, recordId: id, decision: "deny", reason: "missing_token", status: 401 });
    return { denied: NextResponse.json({ error: "missing_token", active: null }, { status: 401 }), intro: null };
  }

  let intro: IntrospectionResult;
  try {
    intro = await introspectAgentToken(token);
  } catch (e) {
    await recordAudit({ method: req.method, recordId: id, decision: "deny", reason: "introspection_failed", status: 401 });
    return {
      denied: NextResponse.json({
        error: "introspection_failed",
        detail: e instanceof Error ? e.message : String(e),
      }, { status: 401 }),
      intro: null,
    };
  }

  // M7: resolve required scopes — per-agent policy wins; else the global env default.
  const clientId = String(intro.client_id ?? "");
  const perAgent = await getRequiredScopes(clientId);
  const requiredScopes = perAgent.length
    ? perAgent
    : process.env.REQUIRED_SCOPE
      ? process.env.REQUIRED_SCOPE.split(/\s+/).filter(Boolean)
      : [];

  const decision = evaluateAccess(intro, {
    requiredScopes,
    resourceAud: process.env.RESOURCE_SERVER_AUD,
  });

  if (!decision.ok) {
    await recordAudit({
      agent: clientId,
      method: req.method,
      recordId: id,
      decision: "deny",
      reason: decision.reason,
      status: decision.status,
    });
    const isInactive = decision.reason === "agent_inactive";
    return {
      denied: NextResponse.json(
        {
          error: decision.reason,
          active: !isInactive,
          reason: isInactive
            ? "RFC 7662 introspection reports this agent token is not active (the agent was suspended or revoked)."
            : decision.reason === "wrong_audience"
              ? "Token audience does not match this resource server (RESOURCE_SERVER_AUD)."
              : `Token is missing required scope(s): ${requiredScopes.join(", ")} (REQUIRED_SCOPE / per-agent policy).`,
        },
        { status: decision.status },
      ),
      intro: null,
    };
  }

  return { denied: null, intro };
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const { denied, intro } = await authorize(req, id);
  if (denied) return denied;

  const agent = String(intro?.client_id ?? "");
  const record = await getRecord(id);
  if (!record) {
    await recordAudit({ agent, method: "GET", recordId: id, decision: "allow", reason: "active", status: 404 });
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  await recordAudit({ agent, method: "GET", recordId: id, decision: "allow", reason: "active", status: 200 });
  return NextResponse.json({ active: true, record });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const { denied, intro } = await authorize(req, id);
  if (denied) return denied;

  const agent = String(intro?.client_id ?? "");
  let patch: unknown;
  try {
    patch = await req.json();
  } catch {
    await recordAudit({ agent, method: "PUT", recordId: id, decision: "allow", reason: "active", status: 400 });
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const updated = await putRecord(id, patch as Record<string, unknown>);
  await recordAudit({ agent, method: "PUT", recordId: id, decision: "allow", reason: "active", status: 200 });
  return NextResponse.json({ active: true, record: updated });
}