import { formatMoney, salePercent } from "@/lib/money";

export function SalePrice({
  price,
  compareAt,
  currency,
  locale,
  tone,
  was,
  off,
}: {
  price: number;
  compareAt: number | null;
  currency: string;
  locale: string;
  tone: "ivory" | "ink";
  was: string;
  off: string;
}) {
  const current = formatMoney(price, currency, locale);
  const percent = salePercent(price, compareAt);
  if (!percent || compareAt == null) return <span>{current}</span>;

  const previous = formatMoney(compareAt, currency, locale);
  const crossed = tone === "ivory" ? "text-ivory decoration-ivory" : "text-charcoal decoration-charcoal";

  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <span>{current}</span>
      <span className={`price-was text-[0.85em] ${crossed}`}>
        <span className="sr-only">{was} </span>
        {previous}
      </span>
      <span className="border border-red-800 bg-ivory px-1.5 py-0.5 font-sans text-[10px] font-bold leading-none text-red-800">
        {off}
      </span>
    </span>
  );
}

export function SaleStamp({ sale, off }: { sale: string; off: string }) {
  return (
    <span className="pointer-events-none absolute left-3 top-3 z-10 rotate-[-4deg] border-2 border-red-800 bg-ivory px-2 py-1 text-center font-sans text-[10px] font-bold leading-tight text-red-800 md:left-4 md:top-4 md:text-xs">
      {sale}
      <span className="mt-0.5 block">{off}</span>
    </span>
  );
}
