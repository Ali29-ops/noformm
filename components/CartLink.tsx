"use client";

import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import { getCartLines } from "@/app/shop-actions";
import { cartCount } from "@/lib/cart-model";
import { BagIcon } from "./Icons";

export function CartLink({
  label,
}: {
  label: string;
}) {
  const [count, setCount] = useState(0);
  const [bump, setBump] = useState(false);

  useEffect(() => {
    const load = () => {
      getCartLines()
        .then((lines) => setCount(cartCount(lines)))
        .catch(() => setCount(0));
    };
    const onAdded = () => {
      load();
      setBump(true);
      window.setTimeout(() => setBump(false), 600);
    };
    load();
    window.addEventListener("nf-cart", onAdded);
    return () => window.removeEventListener("nf-cart", onAdded);
  }, []);

  return (
    <Link
      href="/cart"
      className="relative flex h-11 w-11 items-center justify-center"
      aria-label={count > 0 ? `${label} (${count})` : label}
      title={label}
    >
      <BagIcon className={`h-[22px] w-[22px] transition-transform duration-300 ${bump ? "scale-125" : ""}`} />
      {count > 0 ? (
        <span className="absolute end-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-burgundy px-1 font-sans text-[10px] font-semibold leading-none text-ivory">
          {count}
        </span>
      ) : null}
    </Link>
  );
}
