"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { bulkOrderStatusAction } from "@/app/admin/actions";
import { errorMessage } from "@/lib/user-error";
import { useConfirm } from "@/components/admin/ConfirmDialog";

import { BULK_FORM_ID } from "@/components/admin/bulk-orders";

/** The row checkboxes live in the server-rendered table and join this form by its id. */
const BOXES = `input[name="ids"][form="${BULK_FORM_ID}"]`;

const targets = [
  { value: "confirmed", label: "Confirmed" },
  { value: "processing", label: "Processing" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

function boxes() {
  return [...document.querySelectorAll<HTMLInputElement>(BOXES)];
}

/** Header checkbox: select or clear every order shown. */
export function SelectAllOrders() {
  const [state, setState] = useState<"none" | "some" | "all">("none");

  useEffect(() => {
    const sync = () => {
      const all = boxes();
      const on = all.filter((box) => box.checked).length;
      setState(on === 0 ? "none" : on === all.length ? "all" : "some");
    };
    sync();
    document.addEventListener("change", sync);
    document.addEventListener("bulk-orders-reset", sync);
    return () => {
      document.removeEventListener("change", sync);
      document.removeEventListener("bulk-orders-reset", sync);
    };
  }, []);

  return (
    <input
      type="checkbox"
      aria-label="Select all orders"
      className="h-4 w-4 cursor-pointer"
      checked={state === "all"}
      ref={(el) => {
        if (el) el.indeterminate = state === "some";
      }}
      onChange={(event) => {
        const on = event.target.checked;
        for (const box of boxes()) box.checked = on;
        document.dispatchEvent(new Event("change"));
      }}
    />
  );
}

export function BulkOrderStatus() {
  const router = useRouter();
  const [count, setCount] = useState(0);
  const [to, setTo] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const { ask, dialog } = useConfirm();
  const [result, setResult] = useState<{ moved: string[]; failed: { id: string; reason: string }[] } | null>(null);

  useEffect(() => {
    const sync = () => setCount(boxes().filter((box) => box.checked).length);
    sync();
    document.addEventListener("change", sync);
    document.addEventListener("bulk-orders-reset", sync);
    return () => {
      document.removeEventListener("change", sync);
      document.removeEventListener("bulk-orders-reset", sync);
    };
  }, []);

  function clearSelection() {
    for (const box of boxes()) box.checked = false;
    document.dispatchEvent(new Event("bulk-orders-reset"));
  }

  return (
    <div className="mt-6">
      {dialog}
      <form
        id={BULK_FORM_ID}
        onSubmit={async (event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          if (!to) return setError("Choose a status.");
          const label = targets.find((t) => t.value === to)?.label ?? to;
          const orders = `${count} order${count === 1 ? "" : "s"}`;
          const emailed = data.get("notify") ? " Customers will be emailed." : " No emails will be sent.";
          const ok = await ask(
            to === "cancelled"
              ? {
                  title: `Cancel ${orders}?`,
                  body: `Their pieces go back into stock. A cancelled order cannot be reopened.${emailed}`,
                  action: count === 1 ? "Cancel order" : "Cancel orders",
                  dismiss: count === 1 ? "Keep order" : "Keep orders",
                  tone: "danger",
                }
              : { title: `Move ${orders} to ${label}?`, body: emailed.trim(), action: `Mark ${label.toLowerCase()}` },
          );
          if (!ok) return;
          setPending(true);
          setError("");
          setResult(null);
          try {
            const outcome = await bulkOrderStatusAction(data);
            setResult(outcome);
            clearSelection();
            setTo("");
            router.refresh();
          } catch (err) {
            setError(errorMessage(err, "Could not update the orders."));
          } finally {
            setPending(false);
          }
        }}
        className={`flex flex-wrap items-end gap-4 border border-hardwood/25 p-4 transition-colors ${
          count > 0 ? "bg-charcoal/[0.04]" : ""
        }`}
      >
        <p className="label min-w-28 self-center">{count > 0 ? `${count} selected` : "Select orders below"}</p>
        <label className="block">
          <span className="label text-hardwood">Change status to</span>
          <select
            name="to"
            value={to}
            onChange={(event) => setTo(event.target.value)}
            disabled={count === 0}
            className="mt-1 min-w-44"
          >
            <option value="">Choose…</option>
            {targets.map((target) => (
              <option key={target.value} value={target.value}>
                {target.label}
              </option>
            ))}
          </select>
        </label>
        {to === "cancelled" ? (
          <label className="block">
            <span className="label text-hardwood">Reason (shown to the customer)</span>
            <input name="reason" className="mt-1 w-64" />
          </label>
        ) : null}
        <label className="flex items-center gap-2 self-center text-sm">
          <input type="checkbox" name="notify" defaultChecked className="h-4 w-4" />
          Email customers
        </label>
        <button
          type="submit"
          disabled={count === 0 || !to || pending}
          className="border border-charcoal bg-charcoal px-5 py-2.5 font-sans text-[11px] uppercase tracking-label text-ivory disabled:opacity-40"
        >
          {pending ? "Updating…" : "Apply"}
        </button>
        {count > 0 ? (
          <button type="button" onClick={clearSelection} className="label self-center text-hardwood">
            Clear
          </button>
        ) : null}
      </form>
      {error ? <p className="mt-3 text-sm text-burgundy">{error}</p> : null}
      {result ? (
        <div className="mt-3 space-y-1 text-sm" role="status">
          {result.moved.length > 0 ? (
            <p className="text-sage">
              Updated {result.moved.length} order{result.moved.length === 1 ? "" : "s"}: {result.moved.join(", ")}
            </p>
          ) : null}
          {result.failed.map((item) => (
            <p key={item.id} className="text-burgundy">
              {item.id} was not changed: {item.reason}
            </p>
          ))}
        </div>
      ) : null}
    </div>
  );
}
