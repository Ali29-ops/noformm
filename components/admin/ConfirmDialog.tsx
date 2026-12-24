"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";

export type ConfirmRequest = {
  title: string;
  body?: string;
  /** What the main button does, e.g. "Cancel order". */
  action: string;
  /** The way out. Avoid "Cancel" next to "Cancel order". */
  dismiss?: string;
  tone?: "solid" | "danger";
};

/**
 * Styled replacement for window.confirm: render `dialog` once, then
 * `await ask({...})` resolves true when the main button is pressed.
 */
export function useConfirm() {
  const [request, setRequest] = useState<ConfirmRequest | null>(null);
  const resolver = useRef<((ok: boolean) => void) | null>(null);
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const bodyId = useId();

  const settle = useCallback((ok: boolean) => {
    resolver.current?.(ok);
    resolver.current = null;
    ref.current?.close();
    setRequest(null);
  }, []);

  const ask = useCallback((next: ConfirmRequest) => {
    resolver.current?.(false);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
      setRequest(next);
    });
  }, []);

  useEffect(() => {
    if (request && !ref.current?.open) ref.current?.showModal();
  }, [request]);

  // Leaving the page counts as "no".
  useEffect(() => () => resolver.current?.(false), []);

  const danger = request?.tone === "danger";
  const button = "min-h-11 px-6 font-sans text-[11px] uppercase tracking-label transition-colors";
  const dialog = request ? (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={request.body ? bodyId : undefined}
      onCancel={(event) => {
        event.preventDefault();
        settle(false);
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) settle(false);
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md bg-ivory p-0 text-charcoal shadow-2xl backdrop:bg-charcoal/50 backdrop:backdrop-blur-sm"
    >
      <div className="p-7 sm:p-9">
        <h2 id={titleId} className="font-serif text-3xl leading-tight">
          {request.title}
        </h2>
        {request.body ? (
          <p id={bodyId} className="mt-3 text-base leading-relaxed text-hardwood">
            {request.body}
          </p>
        ) : null}
        <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" autoFocus onClick={() => settle(false)} className={`${button} border border-hardwood/40 hover:border-charcoal`}>
            {request.dismiss ?? "Go back"}
          </button>
          <button
            type="button"
            onClick={() => settle(true)}
            className={`${button} text-ivory ${danger ? "bg-burgundy hover:bg-burgundy/90" : "bg-charcoal hover:bg-charcoal/90"}`}
          >
            {request.action}
          </button>
        </div>
      </div>
    </dialog>
  ) : null;

  return { ask, dialog };
}
