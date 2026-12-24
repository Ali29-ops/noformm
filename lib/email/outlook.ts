import { createHash, randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { getDb } from "../db";
import { settings } from "../db/schema";

/**
 * Sends mail from one Microsoft 365 (Outlook) mailbox. The studio owner signs in
 * once from Admin → Mail (OAuth code flow with PKCE); we keep the refresh token.
 * Uses the delegated Mail.Send permission, so only that mailbox can send.
 *
 * Both rows live in the settings table under keys getSettings() never returns.
 */
const CONNECTION = "_outlook";
const PENDING = "_outlook_pending";
const SCOPE = "openid profile email offline_access https://graph.microsoft.com/Mail.Send";
const TIMEOUT_MS = 15_000;
const PENDING_MS = 15 * 60_000;
export const OUTLOOK_CALLBACK = "/api/outlook/callback";

type App = { tenantId: string; clientId: string; secret: string };
type Connection = App & { refreshToken: string; mailbox: string; connectedAt: string };
type Pending = App & { state: string; verifier: string; redirectUri: string; adminId: string; expiresAt: number };

/** Outcomes shown on the Mail page; never carries text from the request. */
export type OutlookResult =
  | "connected" | "disconnected" | "ids" | "secret" | "secret-id" | "secret-expired"
  | "client" | "redirect" | "admin" | "denied" | "stale" | "owner" | "failed";

export class OutlookError extends Error {
  constructor(readonly result: OutlookResult, message: string) {
    super(message);
  }
}

async function read<T>(key: string): Promise<T | null> {
  const db = await getDb();
  const [row] = await db.select().from(settings).where(eq(settings.key, key));
  return row ? (row.value as T) : null;
}

async function write(key: string, value: Connection | Pending) {
  const db = await getDb();
  const updatedAt = new Date().toISOString();
  await db
    .insert(settings)
    .values({ key, value, updatedAt })
    .onConflictDoUpdate({ target: settings.key, set: { value, updatedAt } });
}

async function remove(key: string) {
  const db = await getDb();
  await db.delete(settings).where(eq(settings.key, key));
}

/** Safe for pages: never includes the secret or token. */
export async function outlookStatus() {
  const [connection, pending] = await Promise.all([read<Connection>(CONNECTION), read<Pending>(PENDING)]);
  const app = pending ?? connection;
  return {
    connected: Boolean(connection),
    mailbox: connection?.mailbox ?? "",
    connectedAt: connection?.connectedAt ?? "",
    tenantId: app?.tenantId ?? "",
    clientId: app?.clientId ?? "",
    hasSecret: Boolean(app?.secret),
  };
}

const GUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** Remembers the attempt and returns the Microsoft sign-in address. */
export async function beginOutlook(input: App & { origin: string; adminId: string }) {
  const { tenantId, clientId } = input;
  if (!GUID.test(tenantId) || !GUID.test(clientId)) throw new OutlookError("ids", "Both IDs must be Microsoft IDs.");
  let secret = input.secret;
  if (GUID.test(secret)) throw new OutlookError("secret-id", "That is the Secret ID.");
  if (!secret) {
    // Left blank: keep the one already saved for this app.
    const saved = [await read<Pending>(PENDING), await read<Connection>(CONNECTION)];
    secret = saved.find((app) => app?.clientId === clientId && app.tenantId === tenantId)?.secret ?? "";
  }
  if (!secret) throw new OutlookError("secret", "The secret is missing.");

  const state = randomBytes(32).toString("base64url");
  const verifier = randomBytes(48).toString("base64url");
  const redirectUri = `${input.origin}${OUTLOOK_CALLBACK}`;
  await write(PENDING, { tenantId, clientId, secret, state, verifier, redirectUri, adminId: input.adminId, expiresAt: Date.now() + PENDING_MS });

  const url = new URL(`https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/authorize`);
  url.search = new URLSearchParams({
    client_id: clientId,
    response_type: "code",
    response_mode: "query",
    redirect_uri: redirectUri,
    scope: SCOPE,
    state,
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256",
    prompt: "select_account",
  }).toString();
  return url.toString();
}

function classify(text: string): OutlookResult {
  if (text.includes("AADSTS7000222")) return "secret-expired";
  if (text.includes("AADSTS7000215")) return "secret";
  if (text.includes("AADSTS700016") || text.includes("AADSTS90002")) return "client";
  if (text.includes("AADSTS50011")) return "redirect";
  if (/AADSTS(90094|90095|65001)/.test(text)) return "admin";
  if (text.includes("AADSTS65004") || text.includes("access_denied")) return "denied";
  return "failed";
}

type TokenReply = {
  access_token?: string;
  refresh_token?: string;
  id_token?: string;
  expires_in?: number;
  error?: string;
  error_description?: string;
};

async function requestToken(app: App, grant: Record<string, string>) {
  const response = await fetch(`https://login.microsoftonline.com/${app.tenantId}/oauth2/v2.0/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: app.clientId, client_secret: app.secret, scope: SCOPE, ...grant }),
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const body = (await response.json().catch(() => ({}))) as TokenReply;
  if (!response.ok || !body.access_token) {
    const detail = `${body.error ?? ""} ${body.error_description ?? ""}`;
    const result = classify(detail);
    const message =
      result === "secret-expired" ? "The Microsoft secret has expired. Create a new one and connect Outlook again in Admin → Mail."
      : result === "secret" ? "Microsoft did not accept the secret. Connect Outlook again in Admin → Mail."
      : body.error === "invalid_grant" ? "The Outlook connection has ended. Connect Outlook again in Admin → Mail."
      : body.error_description?.split(/\r?\n/)[0] || `Microsoft sign-in responded ${response.status}.`;
    throw new OutlookError(result, message);
  }
  return body as TokenReply & { access_token: string };
}

/** The id token comes straight from Microsoft over TLS, so reading it is enough. */
function mailboxFrom(idToken: string | undefined) {
  try {
    const claims = JSON.parse(Buffer.from(idToken!.split(".")[1], "base64url").toString("utf8")) as Record<string, unknown>;
    return String(claims.preferred_username ?? claims.email ?? "").toLowerCase();
  } catch {
    return "";
  }
}

/** Handles Microsoft's redirect back. The working connection is replaced only on success. */
export async function finishOutlook(input: { params: URLSearchParams; adminId: string }) {
  const pending = await read<Pending>(PENDING);
  const state = input.params.get("state");
  if (!pending || !state || state !== pending.state || pending.adminId !== input.adminId || pending.expiresAt < Date.now()) {
    throw new OutlookError("stale", "This sign-in attempt is no longer valid.");
  }
  // One use only; the app details stay so a retry does not need them again.
  await write(PENDING, { ...pending, state: "", verifier: "", expiresAt: 0 });

  const code = input.params.get("code");
  if (!code) {
    throw new OutlookError(classify(`${input.params.get("error") ?? ""} ${input.params.get("error_description") ?? ""}`), "Microsoft did not complete the sign-in.");
  }
  const { tenantId, clientId, secret } = pending;
  const reply = await requestToken({ tenantId, clientId, secret }, {
    grant_type: "authorization_code",
    code,
    redirect_uri: pending.redirectUri,
    code_verifier: pending.verifier,
  });
  if (!reply.refresh_token) throw new OutlookError("failed", "Microsoft did not return a lasting sign-in.");
  const mailbox = mailboxFrom(reply.id_token);
  await write(CONNECTION, { tenantId, clientId, secret, refreshToken: reply.refresh_token, mailbox, connectedAt: new Date().toISOString() });
  await remove(PENDING);
  return mailbox;
}

export async function disconnectOutlook() {
  await remove(CONNECTION);
  await remove(PENDING);
}

let cached: { token: string; connectedAt: string; expiresAt: number } | null = null;

async function accessToken(connection: Connection, fresh = false) {
  if (!fresh && cached && cached.connectedAt === connection.connectedAt && cached.expiresAt > Date.now()) return cached.token;
  const reply = await requestToken(connection, { grant_type: "refresh_token", refresh_token: connection.refreshToken });
  if (reply.refresh_token) {
    // Microsoft rotates the refresh token; do not overwrite a newer connection.
    const current = await read<Connection>(CONNECTION);
    if (current?.connectedAt === connection.connectedAt) await write(CONNECTION, { ...current, refreshToken: reply.refresh_token });
  }
  cached = {
    token: reply.access_token,
    connectedAt: connection.connectedAt,
    expiresAt: Date.now() + ((reply.expires_in ?? 3600) - 300) * 1000,
  };
  return cached.token;
}

export async function sendWithOutlook(message: { to: string; subject: string; html: string }) {
  const connection = await read<Connection>(CONNECTION);
  if (!connection) throw new Error("Outlook is not connected.");
  const post = (token: string) =>
    fetch("https://graph.microsoft.com/v1.0/me/sendMail", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        message: {
          subject: message.subject,
          body: { contentType: "HTML", content: message.html },
          toRecipients: [{ emailAddress: { address: message.to } }],
        },
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

  let response = await post(await accessToken(connection));
  if (response.status === 401) response = await post(await accessToken((await read<Connection>(CONNECTION)) ?? connection, true));
  // Success is 202 with an empty body: Graph returns no message id.
  if (response.ok) return response.headers.get("request-id") ?? "";
  const body = (await response.json().catch(() => ({}))) as { error?: { message?: string } };
  throw new Error(body.error?.message || `Microsoft Graph responded ${response.status}.`);
}
