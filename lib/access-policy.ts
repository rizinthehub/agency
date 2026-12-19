/**
 * Pure authorization-policy evaluation for the protected resource server (M6).
 *
 * Extracted out of the Next route handler so the kill switch, audience, and scope
 * checks can be unit-tested without a live ThunderID tenant or the Next runtime.
 * The route supplies configuration (required scope + expected audience) read from
 * env; this module contains only decision logic over the introspection claim.
 */
export type IntrospectionClaim = {
  active: boolean;
  aud?: string | string[];
  scope?: string;
  client_id?: string;
};

export type AccessDecision =
  | { ok: true }
  | {
      ok: false;
      reason: "agent_inactive" | "wrong_audience" | "missing_scope";
      status: 401 | 403;
    };

export function evaluateAccess(
  claim: IntrospectionClaim,
  config: { requiredScope?: string; resourceAud?: string },
): AccessDecision {
  // The kill switch: a suspended or revoked agent is reported inactive by RFC 7662.
  if (!claim.active) {
    return { ok: false, reason: "agent_inactive", status: 401 };
  }

  if (config.resourceAud) {
    const auds = Array.isArray(claim.aud)
      ? claim.aud
      : claim.aud
        ? [claim.aud]
        : [];
    if (!auds.includes(config.resourceAud)) {
      return { ok: false, reason: "wrong_audience", status: 403 };
    }
  }

  if (config.requiredScope) {
    const scopes = String(claim.scope ?? "")
      .split(/\s+/)
      .filter(Boolean);
    if (!scopes.includes(config.requiredScope)) {
      return { ok: false, reason: "missing_scope", status: 403 };
    }
  }

  return { ok: true };
}