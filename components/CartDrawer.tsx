"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { getCartLines } from "@/app/shop-actions";
import { cartCount } from "@/lib/cart-model";
import { CheckIcon, CloseIcon } from "./Icons";

export type AddedItem = {
  name: string;
  image?: string | null;
  priceLabel?: string;
  variant?: string;
};

/** Tell the drawer a piece was just added. Also refreshes the header cart badge. */
export function announceAdded(item: AddedItem) {
  window.dispatchEvent(new Event("nf-cart"));
  window.dispatchEvent(new CustomEvent<AddedItem>("nf-cart-added", { detail: item }));
}

export function CartDrawer() {
  const t = useTranslations("shop");
  const pathname = usePathname();
  const [item, setItem] = useState<AddedItem | null>(null);
  const [count, setCount] = useState(0);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onAdded = (event: Event) => {
      const detail = (event as CustomEvent<AddedItem>).detail;
      setItem(detail);
      getCartLines()
        .then((lines) => setCount(cartCount(lines)))
        .catch(() => setCount(0));
    };
    window.addEventListener("nf-cart-added", onAdded);
    return () => window.removeEventListener("nf-cart-added", onAdded);
  }, []);

  useEffect(() => setItem(null), [pathname]);

  useEffect(() => {
    if (!item) return;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setItem(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [item]);

  const open = Boolean(item);

  return (
    <div className={`fixed inset-0 z-[150] ${open ? "" : "pointer-events-none"}`} inert={!open}>
      <button
        type="button"
        tabIndex={-1}
        aria-label={t("continue")}
        onClick={() => setItem(null)}
        className={`absolute inset-0 bg-charcoal/40 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        className={`absolute inset-y-0 end-0 flex w-full max-w-md flex-col bg-ivory text-charcoal shadow-2xl transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "ltr:translate-x-full rtl:-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-hardwood/20 px-6 py-4">
          <p id="cart-drawer-title" className="flex items-center gap-2 font-sans text-sm font-medium">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-sage text-ivory">
              <CheckIcon className="h-4 w-4" />
            </span>
            {t("addedTitle")}
          </p>
          <button
            ref={closeRef}
            type="button"
            onClick={() => setItem(null)}
            className="flex h-11 w-11 items-center justify-center"
            aria-label={t("continue")}
          >
            <CloseIcon />
          </button>
        </div>

        {item ? (
          <div className="flex gap-4 px-6 py-6">
            <div className="relative h-28 w-24 shrink-0 overflow-hidden bg-hardwood/10">
              {item.image ? (
                <Image src={item.image} alt="" fill className="object-cover" sizes="96px" unoptimized={!item.image.startsWith("/")} />
              ) : null}
            </div>
            <div className="min-w-0">
              <p className="font-serif text-2xl leading-tight">{item.name}</p>
              {item.variant ? <p className="mt-1 text-sm text-hardwood">{item.variant}</p> : null}
              {item.priceLabel ? <p className="mt-2 font-sans text-base font-medium">{item.priceLabel}</p> : null}
            </div>
          </div>
        ) : null}

        <div className="mt-auto space-y-3 border-t border-hardwood/20 px-6 py-6">
          <p className="text-sm text-hardwood">{t("itemsInCart", { count })}</p>
          <Link
            href="/checkout"
            className="flex h-14 w-full items-center justify-center bg-charcoal font-sans text-[12px] font-medium uppercase tracking-label text-ivory transition-colors hover:bg-black"
          >
            {t("secureCheckout")}
          </Link>
          <Link
            href="/cart"
            className="flex h-14 w-full items-center justify-center border border-charcoal font-sans text-[12px] font-medium uppercase tracking-label transition-colors hover:bg-charcoal hover:text-ivory"
          >
            {t("viewCart")}
          </Link>
          <button
            type="button"
            onClick={() => setItem(null)}
            className="flex h-11 w-full items-center justify-center font-sans text-[11px] uppercase tracking-label text-hardwood underline-offset-4 hover:underline"
          >
            {t("continue")}
          </button>
        </div>
      </aside>
    </div>
  );
}
