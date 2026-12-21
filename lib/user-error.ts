/**
 * Errors meant to be read by the person using the site ("Choose a size.", "Too many attempts").
 *
 * In production, Next.js replaces the message of any error thrown by a server action with a
 * generic "An error occurred in the Server Components render…" text, but it keeps an error's
 * `digest`. We carry the readable message in the digest and read it back on the client.
 */
const PREFIX = "NF_USER:";
const GENERIC = /Server Components render|digest property/i;

/** The digest that carries `message` through to the client. */
export function userDigest(message: string): string {
  return PREFIX + message;
}

export function userError(message: string): Error {
  const error = new Error(message) as Error & { digest: string };
  error.digest = userDigest(message);
  return error;
}

/** The message to show for a caught error, or `fallback` when it is not meant for people. */
export function errorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === "object") {
    const digest = (error as { digest?: unknown }).digest;
    if (typeof digest === "string" && digest.startsWith(PREFIX)) return digest.slice(PREFIX.length);
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string" && message && !GENERIC.test(message)) return message;
  }
  return fallback;
}
