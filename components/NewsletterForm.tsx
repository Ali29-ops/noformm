"use client";

import { FormEvent, useState } from "react";
import { subscribeAction } from "@/app/shop-actions";
import { errorMessage } from "@/lib/user-error";

export function NewsletterForm({
  placeholder,
  button,
  thanks,
}: {
  placeholder: string;
  button: string;
  thanks: string;
}) {
  const [state, setState] = useState<"idle" | "pending" | "done">("idle");
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("pending");
    setError("");
    try {
      await subscribeAction(new FormData(event.currentTarget));
      setState("done");
    } catch (err) {
      setError(errorMessage(err, "Could not subscribe."));
      setState("idle");
    }
  }

  if (state === "done") {
    return (
      <p className="mt-5 text-charcoal" role="status">
        {thanks}
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="relative mt-5">
      <div className="flex max-w-md border border-charcoal">
        <label className="min-w-0 flex-1">
          <span className="sr-only">{placeholder}</span>
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder={placeholder}
            className="h-12 border-0 px-4 py-0 text-sm"
          />
        </label>
        <button
          type="submit"
          disabled={state === "pending"}
          className="h-12 shrink-0 bg-charcoal px-6 font-sans text-[11px] font-semibold uppercase tracking-label text-ivory disabled:opacity-50"
        >
          {state === "pending" ? "…" : button}
        </button>
      </div>
      {/* Honeypot. sr-only clipping (not an off-screen offset) so it never widens the page in RTL. */}
      <div className="sr-only" aria-hidden>
        <input name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {error ? <p className="mt-2 text-sm text-burgundy">{error}</p> : null}
    </form>
  );
}
