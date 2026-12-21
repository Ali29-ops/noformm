"use client";

import Image from "next/image";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { setCartQtyAction } from "@/app/shop-actions";
import { lineKey } from "@/lib/product-options";
import { formatMoney } from "@/lib/money";
import { useRouter } from "@/i18n/navigation";
import { errorMessage } from "@/lib/user-error";

export function CartEditor({
  rows,
  totalLabel,
  total,
  removeLabel,
  currency = "EGP",
}: {
  rows: {
    slug: string;
    name: string;
    quantity: number;
    price: number;
    image: string;
    max: number;
    color?: string;
    colorLabel?: string;
    material?: string;
    size?: string;
    sizeLabel?: string;
    materialLabel?: string;
  }[];
  totalLabel?: string;
  total?: string;
  removeLabel: string;
  currency?: string;
}) {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("shop");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  async function change(slug: string, quantity: number, color?: string, material?: string, size?: string) {
    const key = lineKey(slug, color, material, size);
    setError("");
    setBusy(key);
    try {
      await setCartQtyAction(slug, quantity, color, material, size);
      window.dispatchEvent(new Event("nf-cart"));
      router.refresh();
    } catch (err) {
      setError(errorMessage(err, "Could not update the cart."));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div>
      <ul className="divide-y divide-hardwood/20 border-y border-hardwood/20">
        {rows.map((row) => (
          <li key={lineKey(row.slug, row.color, row.material, row.size)} className="flex items-start gap-4 py-6 md:gap-6">
            {row.image ? (
              <div className="relative h-28 w-24 shrink-0 overflow-hidden bg-[#e9e5dc]">
                <Image src={row.image} alt="" fill className="object-cover" sizes="80px" />
              </div>
            ) : null}
            <div className="min-w-0 flex-1">
              <p className="font-serif text-2xl">{row.name}</p>
              {row.sizeLabel || row.materialLabel || row.colorLabel ? (
                <p className="mt-1 text-sm text-hardwood">
                  {[row.sizeLabel, row.materialLabel, row.colorLabel].filter(Boolean).join(" · ")}
                </p>
              ) : null}
              <p className="mt-1 text-sm text-hardwood">{formatMoney(row.price, currency, locale)}</p>
              <div className="mt-3 flex items-center gap-5">
                <div className="flex h-10 items-center border border-hardwood/30" role="group" aria-label={t("quantity")}>
                  <button
                    type="button"
                    aria-label={t("qtyFewer")}
                    disabled={busy === lineKey(row.slug, row.color, row.material, row.size) || row.quantity <= 1}
                    onClick={() => change(row.slug, row.quantity - 1, row.color, row.material, row.size)}
                    className="flex h-full w-10 items-center justify-center text-lg text-charcoal disabled:text-hardwood/30"
                  >
                    −
                  </button>
                  <span className="min-w-[2rem] text-center font-sans text-sm font-medium" aria-live="polite">
                    {row.quantity}
                  </span>
                  <button
                    type="button"
                    aria-label={t("qtyMore")}
                    disabled={busy === lineKey(row.slug, row.color, row.material, row.size) || row.quantity >= row.max}
                    onClick={() => change(row.slug, row.quantity + 1, row.color, row.material, row.size)}
                    className="flex h-full w-10 items-center justify-center text-lg text-charcoal disabled:text-hardwood/30"
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  className="flex h-10 items-center font-sans text-[11px] uppercase tracking-wide text-hardwood underline underline-offset-4 hover:text-charcoal"
                  onClick={() => change(row.slug, 0, row.color, row.material, row.size)}
                >
                  {removeLabel}
                </button>
              </div>
            </div>
            <p className="self-start font-sans text-base font-medium">{formatMoney(row.price * row.quantity, currency, locale)}</p>
          </li>
        ))}
      </ul>
      {error ? <p className="mt-4 text-sm text-burgundy">{error}</p> : null}
      {total ? (
        <p className="mt-8 flex justify-between font-serif text-2xl">
          <span>{totalLabel}</span>
          <span>{total}</span>
        </p>
      ) : null}
    </div>
  );
}
