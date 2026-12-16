/**
 * Resource-server side of M3.
 *
 * This module owns the OAuth client the PROTECTED RESOURCE SERVER uses to verify
 * the bearer tokens that agents present. Verification is done with RFC 7662 token
 * introspection (ThunderIDNodeClient.introspectToken, inherited by ThunderIDNext).
 *
 * Why introspection (and not just decoding the JWT):
 *   A JWT access token is valid until it expires and knows nothing about whether the
 *   agent that owns it was suspended or revoked five minutes ago. Introspection asks
 *   the server of record and returns `{ active: false }` the instant an agent is
 *   suspended. That live signal is the "kill switch that works" M4 depends on.
 *
 * The introspecting client authenticates AS the resource server (its own
 * client_id + client_secret), exactly as the SDK's introspectToken does.
 */
import { ThunderIDNext } from "@thunderid/nextjs";

const BASE_URL = process.env.NEXT_PUBLIC_THUNDERID_BASE_URL;
const OU_ID = process.env.THUNDERID_OU_ID;
const CLIENT_ID =
  process.env.RESOURCE_SERVER_CLIENT_ID ?? process.env.THUNDERID_ADMIN_CLIENT_ID;
const CLIENT_SECRET =
  process.env.RESOURCE_SERVER_CLIENT_SECRET ?? process.env.THUNDERID_ADMIN_CLIENT_SECRET;

/** OU-scoped introspection endpoint, overridable for tenants that differ. */
function introspectionUrl(): string {
  if (process.env.THUNDERID_INTROSPECTION_URL) {
    return process.env.THUNDERID_INTROSPECTION_URL;
  }
  const base = (BASE_URL ?? "").replace(/\/+$/, "");
  const ou = (OU_ID ?? "").replace(/^\/+|\/+$/g, "");
  return `${base}/ou/${ou}/oauth2/introspect`;
}

type ResourceClient = InstanceType<typeof ThunderIDNext>;

let clientPromise: Promise<ResourceClient> | null = null;

export function getResourceServerClient(): Promise<ResourceClient> {
  if (clientPromise) return clientPromise;

  if (!BASE_URL || !OU_ID || !CLIENT_ID || !CLIENT_SECRET) {
    return Promise.reject(
      new Error(
        "Resource server is not configured. Set NEXT_PUBLIC_THUNDERID_BASE_URL, " +
          "THUNDERID_OU_ID, and RESOURCE_SERVER_CLIENT_ID/SECRET (or reuse THUNDERID_ADMIN_CLIENT_*).",
      ),
    );
  }

  const client = new ThunderIDNext();
  clientPromise = client
    .initialize({
      baseUrl: BASE_URL,
      clientId: CLIENT_ID,
      clientSecret: CLIENT_SECRET,
      // The OU is encoded in the endpoint path (the SDK applies it per call, not via
      // config); we point introspection at the OU-scoped URL directly.
      endpoints: { introspection: introspectionUrl() },
    })
    .then(() => client);

  return clientPromise;
}

export type IntrospectionResult = Record<string, unknown> & { active: boolean };

/**
 * Introspect an agent's bearer token. Throws if the resource server itself cannot
 * authenticate against the introspection endpoint; otherwise returns the server's
 * verdict, including `active` (the kill-switch signal) and token claims such as
 * `client_id`, `scope`, and `aud`.
 */
export async function introspectAgentToken(token: string): Promise<IntrospectionResult> {
  const client = await getResourceServerClient();
  return client.introspectToken(token);
}