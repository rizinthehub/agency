import { NextRequest, NextResponse } from "next/server";
import { introspectAgentToken, type IntrospectionResult } from "@/lib/resource-server";
import { getRecord, putRecord } from "@/lib/records";
import { recordAudit } from "@/lib/audit";

export const dynamic = "force-dynamic";

function bearerToken(req: NextRequest): string | null {
  const auth = req.headers.get("authorization") ?? "";
  const m = auth.match(/^Bearer\s+(.+)$/i);
  return m ? m[1] : null;
}

function audienceMatches(intro: IntrospectionResult): boolean {
  const expected = process.env.RESOURCE_SERVER_AUD;
  if (!expected) return true; // no audience policy configured
  const aud = intro.aud;
  const auds = Array.isArray(aud) ? aud : aud ? [aud] : [];
  return auds.includes(expected);
}

/**
 * M5: optional OAuth scope enforcement derived from the introspection `scope` claim.
 * Off unless REQUIRED_SCOPE is set, so it never breaks the M4 (active-only) demo.
 */
function scopeOk(intro: IntrospectionResult): boolean {
  const required = process.env.REQUIRED_SCOPE;
  if (!required) return true;
  const scopes = String(intro.scope ?? "").split(/\s+/).filter(Boolean);
  return scopes.includes(required);
}

type AuthResult = { denied: NextResponse | null; intro: IntrospectionResult | null };

/**
 * Enforce agent authentication via live token introspection. Records every decision in
 * the audit log. Returns a response when access is denied, or `intro` when authorized.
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

  // The kill switch: a suspended or revoked agent is reported inactive in real time.
  if (!intro.active) {
    await recordAudit({ agent: String(intro.client_id ?? ""), method: req.method, recordId: id, decision: "deny", reason: "agent_inactive", status: 401 });
    return {
      denied: NextResponse.json({
        error: "agent_inactive",
        active: false,
        reason:
          "RFC 7662 introspection reports this agent token is not active " +
          "(the agent was suspended or revoked).",
      }, { status: 401 }),
      intro: null,
    };
  }

  if (!audienceMatches(intro)) {
    await recordAudit({ agent: String(intro.client_id ?? ""), method: req.method, recordId: id, decision: "deny", reason: "wrong_audience", status: 403 });
    return { denied: NextResponse.json({ error: "wrong_audience", active: true }, { status: 403 }), intro: null };
  }

  if (!scopeOk(intro)) {
    await recordAudit({ agent: String(intro.client_id ?? ""), method: req.method, recordId: id, decision: "deny", reason: "missing_scope", status: 403 });
    return { denied: NextResponse.json({ error: "missing_scope", active: true }, { status: 403 }), intro: null };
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