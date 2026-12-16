import { NextRequest, NextResponse } from "next/server";
import { introspectAgentToken, type IntrospectionResult } from "@/lib/resource-server";
import { getRecord, putRecord } from "@/lib/records";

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
 * Enforce agent authentication via live token introspection.
 * Returns a NextResponse to send back when access is denied, or `null` when the
 * caller is authorized to proceed.
 */
async function authorize(req: NextRequest): Promise<NextResponse | null> {
  const token = bearerToken(req);
  if (!token) {
    return NextResponse.json({ error: "missing_token", active: null }, { status: 401 });
  }

  let intro: IntrospectionResult;
  try {
    intro = await introspectAgentToken(token);
  } catch (e) {
    return NextResponse.json(
      {
        error: "introspection_failed",
        detail: e instanceof Error ? e.message : String(e),
      },
      { status: 401 },
    );
  }

  // The kill switch: a suspended or revoked agent is reported inactive in real time.
  if (!intro.active) {
    return NextResponse.json(
      {
        error: "agent_inactive",
        active: false,
        reason:
          "RFC 7662 introspection reports this agent token is not active " +
          "(the agent was suspended or revoked).",
      },
      { status: 401 },
    );
  }

  if (!audienceMatches(intro)) {
    return NextResponse.json({ error: "wrong_audience", active: true }, { status: 403 });
  }

  return null;
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const denied = await authorize(req);
  if (denied) return denied;

  const record = await getRecord(id);
  if (!record) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  return NextResponse.json({ active: true, record });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const denied = await authorize(req);
  if (denied) return denied;

  let patch: unknown;
  try {
    patch = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const updated = await putRecord(id, patch as Record<string, unknown>);
  return NextResponse.json({ active: true, record: updated });
}