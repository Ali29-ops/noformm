import { headers } from "next/headers";
import { connectOutlookAction, disconnectOutlookAction, sendTestEmailAction } from "@/app/admin/actions";
import { Button, Field, formatDate } from "@/components/admin/ui";
import { OUTLOOK_CALLBACK, outlookStatus, type OutlookResult } from "@/lib/email/outlook";

const messages: Record<OutlookResult, string> = {
  connected: "Outlook is connected. Send a test email to be sure.",
  disconnected: "Outlook is disconnected. New emails are stored here and not sent.",
  ids: "One of the IDs is not right. Copy both from the app's Overview page in Microsoft Entra.",
  secret: "The secret was not accepted. In Certificates & secrets, copy the text under Value.",
  "secret-id": "That is the Secret ID. Copy the text under Value instead; if it is hidden, create a new secret.",
  "secret-expired": "The secret has expired. Create a new one in Microsoft Entra and paste its Value here.",
  client: "Microsoft could not find this app. Check that the two IDs are not swapped.",
  redirect: "The return link is not registered. Add the link below under Authentication in Microsoft Entra.",
  admin: "Microsoft asked for an admin's approval. Your company blocks this kind of sign-in for normal accounts.",
  denied: "The sign-in was cancelled. Press Connect Outlook again and choose Accept.",
  stale: "That sign-in took too long or was already used. Press Connect Outlook again.",
  owner: "Only owners can connect or disconnect Outlook.",
  failed: "Microsoft did not complete the sign-in. Please try again.",
};

export async function OutlookConnect({ result, isOwner }: { result?: string; isOwner: boolean }) {
  const [status, h] = await Promise.all([outlookStatus(), headers()]);
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
  const local = /^(localhost|127\.0\.0\.1)(:|$)/.test(host);
  const callback = `${local ? "http" : "https"}://${host}${OUTLOOK_CALLBACK}`;
  const message = result && Object.hasOwn(messages, result) ? messages[result as OutlookResult] : "";
  const good = result === "connected" || result === "disconnected";

  return (
    <section className="mt-10 border border-hardwood/25 p-6" aria-labelledby="outlook-title">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 id="outlook-title" className="font-serif text-2xl">Outlook</h2>
          <p className="mt-1 text-sm text-hardwood">
            {status.connected
              ? `Sending from ${status.mailbox || "your mailbox"} since ${formatDate(status.connectedAt)}.`
              : "Not connected."}
          </p>
        </div>
        {status.connected ? (
          <div className="flex flex-wrap items-center gap-5">
            <form action={sendTestEmailAction}>
              <Button>Send test email</Button>
            </form>
            {isOwner ? (
              <form action={disconnectOutlookAction}>
                <Button tone="quiet">Disconnect</Button>
              </form>
            ) : null}
          </div>
        ) : null}
      </div>

      {message ? (
        <p role="status" className={`mt-4 text-sm ${good ? "text-sage" : "text-burgundy"}`}>
          {message}
        </p>
      ) : null}

      {isOwner ? (
        <details className="mt-5" open={!status.connected}>
          <summary className="label cursor-pointer">{status.connected ? "Reconnect or change the app" : "Connect"}</summary>
          <form action={connectOutlookAction} className="mt-5 grid gap-5 md:grid-cols-3">
            <Field label="Application (client) ID">
              <input name="clientId" defaultValue={status.clientId} required autoComplete="off" spellCheck={false} />
            </Field>
            <Field label="Directory (tenant) ID">
              <input name="tenantId" defaultValue={status.tenantId} required autoComplete="off" spellCheck={false} />
            </Field>
            <Field label="Secret value">
              <input
                name="secret"
                type="password"
                autoComplete="off"
                required={!status.hasSecret}
                placeholder={status.hasSecret ? "Saved. Leave blank to keep it" : ""}
              />
            </Field>
            <div className="md:col-span-3">
              <p className="text-sm text-hardwood">
                This link must be saved in Microsoft Entra, under Authentication → Web:
              </p>
              <code className="mt-1 block select-all break-all text-sm">{callback}</code>
              <Button className="mt-5">Connect Outlook</Button>
            </div>
          </form>
        </details>
      ) : null}
    </section>
  );
}
